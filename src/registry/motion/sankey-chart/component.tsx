"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SMOOTH } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

export interface SankeyNode {
  /** 节点唯一标识 */
  id: string;
  /** 节点名称 */
  label: string;
  /** 取第几号图表色，1 到 8；不填按列取色 */
  colorIndex?: number;
}

export interface SankeyLink {
  source: string;
  target: string;
  /** 正数流量；零、负数和自环会被剔除 */
  value: number;
}

export interface SankeyChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  nodes: SankeyNode[];
  links: SankeyLink[];
  title?: string;
  subtitle?: string;
  height?: number;
  /** 节点竖条宽度 */
  nodeWidth?: number;
  /** 同列节点间距 */
  nodePadding?: number;
  /** 节点旁显示数值 */
  showValues?: boolean;
  valueFormatter?: (value: number) => string;
  /** 受控：高亮的节点 id，或 `来源->目标` 形式的流带 id */
  activeId?: string | null;
  onActiveIdChange?: (id: string | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const chartColor = (index: number) => `var(--chart-${(((index - 1) % 8) + 8) % 8 + 1})`;
const linkId = (l: { source: string; target: string }) => `${l.source}->${l.target}`;

interface LaidNode extends SankeyNode {
  col: number;
  value: number;
  inValue: number;
  outValue: number;
  x: number;
  y: number;
  h: number;
  color: string;
}

interface LaidLink extends SankeyLink {
  id: string;
  sy: number;
  ty: number;
  width: number;
  x0: number;
  x1: number;
}

function layout(
  nodes: SankeyNode[],
  rawLinks: SankeyLink[],
  width: number,
  height: number,
  nodeWidth: number,
  nodePadding: number
) {
  const ids = new Set(nodes.map((n) => n.id));
  const merged = new Map<string, SankeyLink>();
  for (const l of rawLinks) {
    if (!ids.has(l.source) || !ids.has(l.target) || l.source === l.target) continue;
    if (!(l.value > 0) || !Number.isFinite(l.value)) continue;
    const key = linkId(l);
    const prev = merged.get(key);
    merged.set(key, prev ? { ...prev, value: prev.value + l.value } : { ...l });
  }

  // 按「离源头几步」分列：深度优先求最长路径，回到祖先的边当成闭环剔除
  const outgoing = new Map<string, SankeyLink[]>();
  for (const l of merged.values()) outgoing.set(l.source, [...(outgoing.get(l.source) ?? []), l]);
  const incomingCount = new Map<string, number>();
  for (const l of merged.values()) incomingCount.set(l.target, (incomingCount.get(l.target) ?? 0) + 1);
  const depth = new Map<string, number>();
  const kept: SankeyLink[] = [];
  const visit = (id: string, d: number, path: Set<string>) => {
    if ((depth.get(id) ?? -1) >= d && !path.has(id)) return;
    depth.set(id, Math.max(depth.get(id) ?? 0, d));
    path.add(id);
    for (const l of outgoing.get(id) ?? []) {
      if (path.has(l.target)) continue;
      visit(l.target, d + 1, path);
    }
    path.delete(id);
  };
  const roots = nodes.filter((n) => !incomingCount.get(n.id));
  for (const r of roots.length ? roots : nodes.slice(0, 1)) visit(r.id, 0, new Set());
  for (const n of nodes) if (!depth.has(n.id)) visit(n.id, 0, new Set());
  for (const l of merged.values()) if ((depth.get(l.target) ?? 0) > (depth.get(l.source) ?? 0)) kept.push(l);

  const cols = Math.max(1, ...nodes.map((n) => (depth.get(n.id) ?? 0) + 1));
  const laid: LaidNode[] = nodes.map((n) => {
    const inValue = kept.filter((l) => l.target === n.id).reduce((s, l) => s + l.value, 0);
    const outValue = kept.filter((l) => l.source === n.id).reduce((s, l) => s + l.value, 0);
    const col = depth.get(n.id) ?? 0;
    return {
      ...n,
      col,
      inValue,
      outValue,
      value: Math.max(inValue, outValue),
      x: 0,
      y: 0,
      h: 0,
      color: chartColor(n.colorIndex ?? col + 1),
    };
  });
  const visibleNodes = laid.filter((n) => n.value > 0);

  const columns: LaidNode[][] = Array.from({ length: cols }, () => []);
  for (const n of visibleNodes) columns[n.col].push(n);
  const k = Math.min(
    ...columns
      .filter((c) => c.length)
      .map((c) => (height - nodePadding * (c.length - 1)) / c.reduce((s, n) => s + n.value, 0))
  );
  const colGap = cols > 1 ? (width - nodeWidth) / (cols - 1) : 0;
  for (const c of columns) {
    const total = c.reduce((s, n) => s + n.value * k, 0) + nodePadding * (c.length - 1);
    let y = (height - total) / 2;
    for (const n of c) {
      n.x = n.col * colGap;
      n.h = Math.max(2, n.value * k);
      n.y = y;
      y += n.value * k + nodePadding;
    }
  }

  const byId = new Map(visibleNodes.map((n) => [n.id, n]));
  const outOffset = new Map<string, number>();
  const inOffset = new Map<string, number>();
  const sorted = [...kept].sort((a, b) => {
    const sa = byId.get(a.source)!;
    const sb = byId.get(b.source)!;
    if (sa !== sb) return sa.y - sb.y;
    return byId.get(a.target)!.y - byId.get(b.target)!.y;
  });
  const laidLinks: LaidLink[] = [];
  for (const l of sorted) {
    const s = byId.get(l.source);
    const t = byId.get(l.target);
    if (!s || !t) continue;
    const w = l.value * k;
    const so = outOffset.get(s.id) ?? 0;
    outOffset.set(s.id, so + w);
    laidLinks.push({ ...l, id: linkId(l), sy: s.y + so + w / 2, ty: 0, width: w, x0: s.x + nodeWidth, x1: t.x });
  }
  // 目标端按来源高低排，减少交叉
  const byTarget = [...laidLinks].sort((a, b) => (a.target === b.target ? a.sy - b.sy : 0));
  for (const l of byTarget) {
    const t = byId.get(l.target)!;
    const to = inOffset.get(t.id) ?? 0;
    inOffset.set(t.id, to + l.width);
    l.ty = t.y + to + l.width / 2;
  }
  return { nodes: visibleNodes, links: laidLinks, cols };
}

function bandPath(l: LaidLink) {
  const mx = (l.x0 + l.x1) / 2;
  return `M ${l.x0.toFixed(1)} ${l.sy.toFixed(1)} C ${mx.toFixed(1)} ${l.sy.toFixed(1)}, ${mx.toFixed(1)} ${l.ty.toFixed(1)}, ${l.x1.toFixed(1)} ${l.ty.toFixed(1)}`;
}

/**
 * 桑基流向图：节点按离源头的步数分列，流带粗细按流量；悬停或聚焦高亮相关的所有流。
 */
export function SankeyChart({
  nodes,
  links,
  title,
  subtitle,
  height = 300,
  nodeWidth = 12,
  nodePadding = 14,
  showValues = true,
  valueFormatter = (v) => v.toLocaleString("zh-CN"),
  activeId: activeProp,
  onActiveIdChange,
  sound = true,
  className,
  ...props
}: SankeyChartProps) {
  const uid = React.useId().replace(/:/g, "");
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.25 });
  const tapGuard = useTapGuard();
  const [width, setWidth] = React.useState(520);
  const [innerActive, setInnerActive] = React.useState<string | null>(null);
  const active = activeProp !== undefined ? activeProp : innerActive;
  const [focusIndex, setFocusIndex] = React.useState(0);
  const buttonRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const labelGutter = width < 420 ? 64 : 92;
  const plotW = Math.max(160, width - labelGutter * 2);
  const plotH = Math.max(120, height);
  const graph = React.useMemo(
    () => layout(nodes, links, plotW, plotH, nodeWidth, nodePadding),
    [nodes, links, plotW, plotH, nodeWidth, nodePadding]
  );

  const setActive = (id: string | null) => {
    if (id === active) return;
    if (activeProp === undefined) setInnerActive(id);
    onActiveIdChange?.(id);
    if (id && sound) playSound("tap", { pitch: 1.05, volume: 0.16 });
  };

  // 被移除的节点拿着焦点时，焦点落到剩下的节点上
  React.useEffect(() => {
    if (focusIndex >= graph.nodes.length) setFocusIndex(Math.max(0, graph.nodes.length - 1));
  }, [graph.nodes.length, focusIndex]);

  const related = React.useMemo(() => {
    if (!active) return null;
    const set = new Set<string>();
    const node = graph.nodes.find((n) => n.id === active);
    if (node) {
      set.add(node.id);
      for (const l of graph.links) {
        if (l.source === node.id || l.target === node.id) {
          set.add(l.id);
          set.add(l.source);
          set.add(l.target);
        }
      }
      return set;
    }
    const link = graph.links.find((l) => l.id === active);
    if (link) {
      set.add(link.id);
      set.add(link.source);
      set.add(link.target);
    }
    return set;
  }, [active, graph]);

  const moveFocus = (next: number) => {
    const clamped = Math.max(0, Math.min(graph.nodes.length - 1, next));
    setFocusIndex(clamped);
    buttonRefs.current[clamped]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const cur = graph.nodes[index];
    if (!cur) return;
    const sameCol = graph.nodes.map((n, i) => ({ n, i })).filter((x) => x.n.col === cur.col);
    const pos = sameCol.findIndex((x) => x.i === index);
    const nearestIn = (col: number) => {
      const cands = graph.nodes.map((n, i) => ({ n, i })).filter((x) => x.n.col === col);
      if (!cands.length) return index;
      const cy = cur.y + cur.h / 2;
      return cands.reduce((best, x) =>
        Math.abs(x.n.y + x.n.h / 2 - cy) < Math.abs(best.n.y + best.n.h / 2 - cy) ? x : best
      ).i;
    };
    if (e.key === "ArrowDown") moveFocus(sameCol[Math.min(sameCol.length - 1, pos + 1)].i);
    else if (e.key === "ArrowUp") moveFocus(sameCol[Math.max(0, pos - 1)].i);
    else if (e.key === "ArrowRight") moveFocus(nearestIn(Math.min(graph.cols - 1, cur.col + 1)));
    else if (e.key === "ArrowLeft") moveFocus(nearestIn(Math.max(0, cur.col - 1)));
    else if (e.key === "Home") moveFocus(0);
    else if (e.key === "End") moveFocus(graph.nodes.length - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const activeNode = graph.nodes.find((n) => n.id === active);
  const activeLink = !activeNode ? graph.links.find((l) => l.id === active) : undefined;
  const nameOf = (id: string) => graph.nodes.find((n) => n.id === id)?.label ?? id;
  const ox = labelGutter;
  const drawn = reduce || inView;
  const morph = reduce ? { duration: 0 } : SPRING_SMOOTH;
  const morphPath = reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.45 };

  let tip: React.ReactNode = null;
  let tipPos = { x: 0, y: 0 };
  if (activeNode) {
    const ins = graph.links.filter((l) => l.target === activeNode.id).sort((a, b) => b.value - a.value).slice(0, 3);
    const outs = graph.links.filter((l) => l.source === activeNode.id).sort((a, b) => b.value - a.value).slice(0, 3);
    tipPos = { x: ox + activeNode.x + nodeWidth / 2, y: activeNode.y };
    tip = (
      <>
        <div className="mb-1 font-medium text-fg">
          {activeNode.label} · <span className="font-mono-num">{valueFormatter(activeNode.value)}</span>
        </div>
        {ins.map((l) => (
          <div key={l.id} className="flex justify-between gap-3 text-fg-secondary">
            <span>来自 {nameOf(l.source)}</span>
            <span className="font-mono-num text-fg">{valueFormatter(l.value)}</span>
          </div>
        ))}
        {outs.map((l) => (
          <div key={l.id} className="flex justify-between gap-3 text-fg-secondary">
            <span>流向 {nameOf(l.target)}</span>
            <span className="font-mono-num text-fg">{Math.round((l.value / activeNode.outValue) * 100)}%</span>
          </div>
        ))}
      </>
    );
  } else if (activeLink) {
    const src = graph.nodes.find((n) => n.id === activeLink.source);
    tipPos = { x: ox + (activeLink.x0 + activeLink.x1) / 2, y: (activeLink.sy + activeLink.ty) / 2 - activeLink.width / 2 };
    tip = (
      <>
        <div className="mb-1 font-medium text-fg">
          {nameOf(activeLink.source)} → {nameOf(activeLink.target)}
        </div>
        <div className="flex justify-between gap-3 text-fg-secondary">
          <span>流量</span>
          <span className="font-mono-num text-fg">{valueFormatter(activeLink.value)}</span>
        </div>
        {src && src.outValue > 0 && (
          <div className="flex justify-between gap-3 text-fg-secondary">
            <span>占来源</span>
            <span className="font-mono-num text-fg">{Math.round((activeLink.value / src.outValue) * 100)}%</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      {(title || subtitle) && (
        <div className="mb-3">
          {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
          {subtitle && <div className="mt-0.5 text-[11px] text-fg-muted">{subtitle}</div>}
        </div>
      )}
      <section
        aria-label={title ? `${title}桑基图` : "桑基图"}
        className="relative w-full"
        style={{ height: plotH }}
        {...tapGuard.handlers}
        onClick={(e) => {
          if (e.target === e.currentTarget) setActive(null);
        }}
      >
        <svg width="100%" height={plotH} viewBox={`0 0 ${width} ${plotH}`} className="block overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={`sk-clip-${uid}`}>
              <motion.rect
                x={-ox}
                y={-20}
                height={plotH + 40}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: drawn ? width + ox : 0 }}
                transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.9 }}
              />
            </clipPath>
            {graph.links.map((l) => {
              const s = graph.nodes.find((n) => n.id === l.source);
              const t = graph.nodes.find((n) => n.id === l.target);
              return (
                <linearGradient key={l.id} id={`sk-${uid}-${l.id.replace(/[^\w-]/g, "_")}`} gradientUnits="userSpaceOnUse" x1={ox + l.x0} x2={ox + l.x1} y1={0} y2={0}>
                  <stop offset="0%" stopColor={s?.color} />
                  <stop offset="100%" stopColor={t?.color} />
                </linearGradient>
              );
            })}
          </defs>
          <g clipPath={`url(#sk-clip-${uid})`} transform={`translate(${ox} 0)`}>
            {graph.links.map((l) => {
              const on = !related || related.has(l.id);
              return (
                <g key={l.id}>
                  <motion.path
                    initial={false}
                    animate={{ d: bandPath(l), strokeWidth: Math.max(1, l.width), strokeOpacity: related ? (on ? 0.62 : 0.1) : 0.32 }}
                    transition={{ d: morphPath, strokeWidth: morphPath, strokeOpacity: reduce ? { duration: 0 } : EASE_OUT }}
                    fill="none"
                    stroke={`url(#sk-${uid}-${l.id.replace(/[^\w-]/g, "_")})`}
                  />
                  <path
                    d={bandPath(l)}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={Math.max(8, l.width)}
                    className="pointer-events-auto cursor-pointer"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(l.id)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                    onClick={() => setActive(active === l.id ? null : l.id)}
                  />
                </g>
              );
            })}
            {graph.nodes.map((n) => {
              const on = !related || related.has(n.id);
              const last = n.col === graph.cols - 1;
              return (
                <g key={n.id} opacity={on ? 1 : 0.35} style={{ transition: "opacity 160ms ease-out" }}>
                  <motion.rect
                    initial={false}
                    animate={{ x: n.x, y: n.y, height: n.h }}
                    transition={morph}
                    width={nodeWidth}
                    rx={3}
                    fill={n.color}
                  />
                  <motion.text
                    initial={false}
                    animate={{ x: last ? n.x + nodeWidth + 6 : n.col === 0 ? n.x - 6 : n.x + nodeWidth + 6, y: n.y + n.h / 2 + 3 }}
                    transition={morph}
                    textAnchor={n.col === 0 && !last ? "end" : "start"}
                    fill="var(--fg-secondary)"
                    className="text-[11px]"
                  >
                    {n.label}
                    {showValues && (
                      <tspan fill="var(--fg-muted)" className="font-mono-num" dx={4}>
                        {valueFormatter(n.value)}
                      </tspan>
                    )}
                  </motion.text>
                </g>
              );
            })}
          </g>
        </svg>

        {graph.nodes.map((n, i) => (
          <button
            key={n.id}
            ref={(el) => {
              buttonRefs.current[i] = el;
            }}
            type="button"
            tabIndex={i === focusIndex ? 0 : -1}
            aria-pressed={active === n.id}
            aria-label={`${n.label}，合计 ${valueFormatter(n.value)}，流入 ${valueFormatter(n.inValue)}，流出 ${valueFormatter(n.outValue)}`}
            onFocus={() => {
              setFocusIndex(i);
              setActive(n.id);
            }}
            onBlur={() => setActive(null)}
            onKeyDown={(e) => onKeyDown(e, i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(n.id)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onClick={() => setActive(active === n.id ? null : n.id)}
            className="absolute rounded-[4px] outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-accent/60"
            style={{ left: ox + n.x - 4, top: n.y - Math.max(0, (24 - n.h) / 2), width: nodeWidth + 8, height: Math.max(24, n.h) }}
          />
        ))}

        {tip && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 min-w-[140px] -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-[10px] border border-line-strong bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-popover backdrop-blur-md"
            style={{ left: Math.min(Math.max(tipPos.x, 80), width - 80), top: Math.max(tipPos.y, 70) }}
          >
            {tip}
          </div>
        )}
      </section>

      <table className="sr-only">
        <caption>{title ?? "桑基图"}流向</caption>
        <thead>
          <tr>
            <th scope="col">来源</th>
            <th scope="col">目标</th>
            <th scope="col">流量</th>
            <th scope="col">占来源比例</th>
          </tr>
        </thead>
        <tbody>
          {graph.links.map((l) => {
            const src = graph.nodes.find((n) => n.id === l.source);
            return (
              <tr key={l.id}>
                <td>{nameOf(l.source)}</td>
                <td>{nameOf(l.target)}</td>
                <td>{valueFormatter(l.value)}</td>
                <td>{src && src.outValue ? `${Math.round((l.value / src.outValue) * 100)}%` : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
