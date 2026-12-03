"use client";

import * as React from "react";
import { GitBranch, Sparkles, Wrench, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import { capturePointer as capture, useDragGate } from "@/lib/touch";

export type WorkflowNodeKind = "trigger" | "model" | "tool" | "branch";
export type WorkflowNodeRun = "idle" | "running" | "done" | "error";

export interface WorkflowNode {
  id: string;
  kind: WorkflowNodeKind;
  title: string;
  detail?: string;
  /** 画布坐标，单位像素 */
  x: number;
  y: number;
  run?: WorkflowNodeRun;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowView {
  x: number;
  y: number;
  scale: number;
}

export interface WorkflowNodeCanvasProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  /** 节点。传入后为受控，位置在松手时通过 onNodesChange 回写 */
  nodes?: WorkflowNode[];
  defaultNodes?: WorkflowNode[];
  onNodesChange?: (nodes: WorkflowNode[]) => void;
  edges?: WorkflowEdge[];
  defaultEdges?: WorkflowEdge[];
  /** 受控：当前选中节点，用于高亮上下游 */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** 受控：画布平移与缩放。拖拽平移在松手时回写 */
  view?: WorkflowView;
  defaultView?: WorkflowView;
  onViewChange?: (view: WorkflowView) => void;
  /** 每步模拟运行的间隔（毫秒），默认 520 */
  stepMs?: number;
  /** 运行结束 */
  onRunEnd?: () => void;
}

const NODE_W = 176;
const NODE_H = 72;

const KIND_LABEL: Record<WorkflowNodeKind, string> = {
  trigger: "触发",
  model: "模型",
  tool: "工具",
  branch: "分支",
};

const KIND_ICON = {
  trigger: Zap,
  model: Sparkles,
  tool: Wrench,
  branch: GitBranch,
} as const;

const KIND_TONE: Record<WorkflowNodeKind, string> = {
  trigger: "var(--accent)",
  model: "var(--chart-1)",
  tool: "var(--chart-3)",
  branch: "var(--chart-5)",
};

const RUN_LABEL: Record<WorkflowNodeRun, string> = {
  idle: "待命",
  running: "运行中",
  done: "完成",
  error: "出错",
};

const DEFAULT_VIEW: WorkflowView = { x: 0, y: 0, scale: 1 };

interface Point {
  x: number;
  y: number;
}

/** 从节点右侧中点连到下一节点左侧中点的贝塞尔曲线 */
export function workflowEdgePath(source: Point, target: Point) {
  const x1 = source.x + NODE_W;
  const y1 = source.y + NODE_H / 2;
  const x2 = target.x;
  const y2 = target.y + NODE_H / 2;
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

/** 沿连线找出选中节点的上游与下游 */
export function traceWorkflow(nodeId: string, edges: WorkflowEdge[]) {
  const upstream = new Set<string>();
  const downstream = new Set<string>();
  const visitUp = (id: string) => {
    for (const edge of edges) {
      if (edge.target === id && !upstream.has(edge.source)) {
        upstream.add(edge.source);
        visitUp(edge.source);
      }
    }
  };
  const visitDown = (id: string) => {
    for (const edge of edges) {
      if (edge.source === id && !downstream.has(edge.target)) {
        downstream.add(edge.target);
        visitDown(edge.target);
      }
    }
  };
  visitUp(nodeId);
  visitDown(nodeId);
  return { upstream, downstream };
}

/** 按入度排出可运行顺序；有环时把剩余节点接在后面 */
export function orderWorkflow(nodes: { id: string }[], edges: WorkflowEdge[]) {
  const indegree = new Map(nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>();
  for (const edge of edges) {
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1);
    const list = outgoing.get(edge.source) ?? [];
    list.push(edge.target);
    outgoing.set(edge.source, list);
  }
  const queue = nodes.map((node) => node.id).filter((id) => (indegree.get(id) ?? 0) === 0);
  const ordered: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) break;
    ordered.push(id);
    for (const next of outgoing.get(id) ?? []) {
      const degree = (indegree.get(next) ?? 1) - 1;
      indegree.set(next, degree);
      if (degree === 0) queue.push(next);
    }
  }
  for (const node of nodes) {
    if (!ordered.includes(node.id)) ordered.push(node.id);
  }
  return ordered;
}

function edgeOnPath(edge: WorkflowEdge, selectedId: string | null, edges: WorkflowEdge[]) {
  if (!selectedId) return true;
  const { upstream, downstream } = traceWorkflow(selectedId, edges);
  const fromOk = edge.source === selectedId || upstream.has(edge.source);
  const toOk = edge.target === selectedId || downstream.has(edge.target);
  return fromOk && toOk;
}

/**
 * 代理工作流画布：触发、模型、工具、分支四类节点，贝塞尔连线，缩放与平移。
 * 拖拽节点和平移画布时只改 DOM 的 transform 与路径，松手才写回状态，避免逐帧重渲染。
 */
export function WorkflowNodeCanvas({
  nodes: nodesProp,
  defaultNodes = [],
  onNodesChange,
  edges: edgesProp,
  defaultEdges = [],
  selectedId: selectedProp,
  defaultSelectedId = null,
  onSelectedChange,
  view: viewProp,
  defaultView = DEFAULT_VIEW,
  onViewChange,
  stepMs = 520,
  onRunEnd,
  className,
  ...props
}: WorkflowNodeCanvasProps) {
  const [innerNodes, setInnerNodes] = React.useState(defaultNodes);
  const [innerEdges] = React.useState(defaultEdges);
  const [innerSelected, setInnerSelected] = React.useState<string | null>(defaultSelectedId);
  const [innerView, setInnerView] = React.useState(defaultView);
  const [runs, setRuns] = React.useState<Record<string, WorkflowNodeRun>>({});
  const [running, setRunning] = React.useState(false);
  const [live, setLive] = React.useState("");

  const nodes = nodesProp ?? innerNodes;
  const edges = edgesProp ?? innerEdges;
  const selectedId = selectedProp !== undefined ? selectedProp : innerSelected;
  const view = viewProp ?? innerView;

  const worldRef = React.useRef<HTMLDivElement | null>(null);
  const edgeRefs = React.useRef(new Map<string, SVGPathElement>());
  const positionsLive = React.useRef<Record<string, Point>>({});
  const viewLive = React.useRef(view);
  const drag = React.useRef<{ id: string; cx: number; cy: number; x: number; y: number } | null>(null);
  const pan = React.useRef<{ cx: number; cy: number; x: number; y: number } | null>(null);
  const paneRef = React.useRef<HTMLDivElement>(null);
  // 触屏上按住 300 毫秒才拖节点或平移画布，滑过去交给页面滚动；轻点节点只选中
  const gate = useDragGate(paneRef, "hold");
  const nodesRef = React.useRef(nodes);
  const edgesRef = React.useRef(edges);
  const timers = React.useRef<number[]>([]);
  const runToken = React.useRef(0);

  nodesRef.current = nodes;
  edgesRef.current = edges;
  viewLive.current = view;
  if (!drag.current) {
    for (const node of nodes) positionsLive.current[node.id] = { x: node.x, y: node.y };
  }

  const applyWorld = (next: WorkflowView) => {
    const el = worldRef.current;
    if (!el) return;
    el.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
  };

  const writeEdges = () => {
    for (const edge of edgesRef.current) {
      const path = edgeRefs.current.get(edge.id);
      const source = positionsLive.current[edge.source];
      const target = positionsLive.current[edge.target];
      if (path && source && target) path.setAttribute("d", workflowEdgePath(source, target));
    }
  };

  const commitNodes = (next: WorkflowNode[]) => {
    if (nodesProp === undefined) setInnerNodes(next);
    onNodesChange?.(next);
  };

  const commitView = (next: WorkflowView) => {
    viewLive.current = next;
    if (viewProp === undefined) setInnerView(next);
    onViewChange?.(next);
  };

  const select = (id: string | null) => {
    if (selectedProp === undefined) setInnerSelected(id);
    onSelectedChange?.(id);
  };

  const moveNode = (id: string, x: number, y: number) => {
    positionsLive.current[id] = { x, y };
    commitNodes(nodesRef.current.map((node) => (node.id === id ? { ...node, x, y } : node)));
  };

  React.useEffect(() => {
    return () => {
      runToken.current += 1;
      for (const id of timers.current) window.clearTimeout(id);
    };
  }, []);

  const stopRun = () => {
    runToken.current += 1;
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setRunning(false);
  };

  const startRun = () => {
    stopRun();
    const token = runToken.current;
    const order = orderWorkflow(nodesRef.current, edgesRef.current);
    const blank: Record<string, WorkflowNodeRun> = {};
    for (const node of nodesRef.current) blank[node.id] = "idle";
    setRuns(blank);
    setRunning(true);
    setLive("开始按连线顺序运行");
    const step = (index: number) => {
      if (token !== runToken.current) return;
      if (index >= order.length) {
        setRunning(false);
        setLive("运行完成");
        onRunEnd?.();
        return;
      }
      const id = order[index];
      const name = nodesRef.current.find((node) => node.id === id)?.title ?? id;
      setRuns((prev) => ({ ...prev, [id]: "running" }));
      setLive(`正在运行 ${name}`);
      const timer = window.setTimeout(() => {
        if (token !== runToken.current) return;
        setRuns((prev) => ({ ...prev, [id]: "done" }));
        step(index + 1);
      }, stepMs);
      timers.current.push(timer);
    };
    step(0);
  };

  const zoom = (factor: number) => {
    const scale = Math.min(1.8, Math.max(0.5, Number((view.scale * factor).toFixed(2))));
    commitView({ ...view, scale });
  };

  const trace = selectedId ? traceWorkflow(selectedId, edges) : null;

  return (
    <section className={cn("min-w-0 space-y-3", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" onClick={() => zoom(1.1)}>
          放大
        </button>
        <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" onClick={() => zoom(1 / 1.1)}>
          缩小
        </button>
        <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" onClick={() => commitView(DEFAULT_VIEW)}>
          重置视图
        </button>
        <button type="button" className="ui-btn ui-btn-accent h-8 px-3 text-xs" onClick={running ? stopRun : startRun}>
          {running ? "停止" : "运行"}
        </button>
        <span role="status" className="font-mono-num text-xs text-fg-muted">
          {live}
        </span>
        <span className="ml-auto font-mono-num text-[11px] text-fg-muted">{Math.round(view.scale * 100)}%</span>
      </div>

      <div
        className="relative h-[440px] min-w-0 touch-manipulation overflow-hidden rounded-panel border border-line bg-well"
        ref={paneRef}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          if ((event.target as HTMLElement).closest("[data-workflow-node]")) return;
          const pane = event.currentTarget;
          gate.down(event, (origin) => {
            pan.current = { cx: origin.clientX, cy: origin.clientY, x: viewLive.current.x, y: viewLive.current.y };
            capture(pane, origin.pointerId, true);
          });
        }}
        onPointerMove={(event) => {
          if (!gate.move(event) || !pan.current) return;
          const next = {
            ...viewLive.current,
            x: pan.current.x + (event.clientX - pan.current.cx),
            y: pan.current.y + (event.clientY - pan.current.cy),
          };
          viewLive.current = next;
          applyWorld(next);
        }}
        onPointerUp={(event) => {
          gate.up(event);
          if (!pan.current) return;
          pan.current = null;
          commitView(viewLive.current);
        }}
        onPointerCancel={() => {
          gate.cancel();
          if (!pan.current) return;
          pan.current = null;
          commitView(viewLive.current);
        }}
      >
        <div
          ref={worldRef}
          className="absolute top-0 left-0 h-[900px] w-[1600px] origin-top-left"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        >
          <svg aria-hidden="true" className="absolute top-0 left-0 overflow-visible" width={1600} height={900}>
            {edges.map((edge) => {
              const source = positionsLive.current[edge.source] ?? { x: 0, y: 0 };
              const target = positionsLive.current[edge.target] ?? { x: 0, y: 0 };
              const active = edgeOnPath(edge, selectedId, edges);
              return (
                <path
                  key={edge.id}
                  ref={(el) => {
                    if (el) edgeRefs.current.set(edge.id, el);
                    else edgeRefs.current.delete(edge.id);
                  }}
                  d={workflowEdgePath(source, target)}
                  fill="none"
                  stroke={active ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={active ? 1.75 : 1.25}
                  opacity={selectedId && !active ? 0.35 : 1}
                />
              );
            })}
          </svg>

          {nodes.map((node) => {
            const Icon = KIND_ICON[node.kind];
            const run = runs[node.id] ?? node.run ?? "idle";
            const flow = !trace
              ? "ready"
              : node.id === selectedId
                ? "selected"
                : trace.upstream.has(node.id)
                  ? "upstream"
                  : trace.downstream.has(node.id)
                    ? "downstream"
                    : "dim";
            return (
              <button
                key={node.id}
                type="button"
                data-workflow-node=""
                data-flow={flow}
                aria-pressed={node.id === selectedId}
                className={cn(
                  "absolute top-0 left-0 flex w-[176px] cursor-grab touch-manipulation flex-col gap-1 rounded-well border border-line bg-surface px-3 py-2 text-left outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-accent",
                  flow === "selected" && "border-accent",
                  flow === "dim" && "opacity-40"
                )}
                style={{ transform: `translate(${node.x}px, ${node.y}px)`, minHeight: NODE_H }}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  event.stopPropagation();
                  const button = event.currentTarget;
                  gate.down(event, (origin) => {
                    const point = positionsLive.current[node.id] ?? { x: node.x, y: node.y };
                    drag.current = { id: node.id, cx: origin.clientX, cy: origin.clientY, x: point.x, y: point.y };
                    capture(button, origin.pointerId, true);
                    select(node.id);
                  });
                }}
                onPointerMove={(event) => {
                  if (!gate.move(event) || !drag.current || drag.current.id !== node.id) return;
                  const scale = viewLive.current.scale || 1;
                  const x = drag.current.x + (event.clientX - drag.current.cx) / scale;
                  const y = drag.current.y + (event.clientY - drag.current.cy) / scale;
                  positionsLive.current[node.id] = { x, y };
                  event.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
                  writeEdges();
                }}
                onPointerUp={(event) => {
                  const { tap } = gate.up(event);
                  if (tap) select(node.id);
                  if (!drag.current || drag.current.id !== node.id) return;
                  const point = positionsLive.current[node.id] ?? { x: node.x, y: node.y };
                  drag.current = null;
                  capture(event.currentTarget, event.pointerId, false);
                  moveNode(node.id, point.x, point.y);
                }}
                onPointerCancel={() => {
                  gate.cancel();
                  if (!drag.current || drag.current.id !== node.id) return;
                  const point = positionsLive.current[node.id] ?? { x: node.x, y: node.y };
                  drag.current = null;
                  moveNode(node.id, point.x, point.y);
                }}
                onKeyDown={(event) => {
                  const step = event.key === "ArrowLeft" ? [-16, 0] : event.key === "ArrowRight" ? [16, 0] : event.key === "ArrowUp" ? [0, -16] : event.key === "ArrowDown" ? [0, 16] : null;
                  if (!step) return;
                  event.preventDefault();
                  const point = positionsLive.current[node.id] ?? { x: node.x, y: node.y };
                  moveNode(node.id, point.x + step[0], point.y + step[1]);
                }}
              >
                <span className="flex items-center gap-1.5 text-[11px] text-fg-muted">
                  <Icon className="size-3.5" aria-hidden="true" style={{ color: KIND_TONE[node.kind] }} />
                  {KIND_LABEL[node.kind]}
                  <span className="ml-auto font-mono-num">{RUN_LABEL[run]}</span>
                </span>
                <span className="truncate text-sm font-medium text-fg">{node.title}</span>
                {node.detail && <span className="truncate text-[11px] text-fg-secondary">{node.detail}</span>}
              </button>
            );
          })}
        </div>
        {nodes.length === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-fg-muted">还没有节点</p>
        )}
      </div>
    </section>
  );
}
