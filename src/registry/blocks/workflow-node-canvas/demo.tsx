"use client";

import { WorkflowNodeCanvas, type WorkflowEdge, type WorkflowNode } from "./component";

const NODES: WorkflowNode[] = [
  { id: "in", kind: "trigger", title: "收到消息", detail: "用户发来一句", x: 32, y: 156 },
  { id: "model", kind: "model", title: "整理语境", detail: "补全器物背景", x: 280, y: 156 },
  { id: "tool", kind: "tool", title: "检索图录", detail: "按名称查条目", x: 540, y: 56 },
  { id: "branch", kind: "branch", title: "是否引用", detail: "有出处才继续", x: 540, y: 256 },
];

const EDGES: WorkflowEdge[] = [
  { id: "e1", source: "in", target: "model" },
  { id: "e2", source: "model", target: "tool" },
  { id: "e3", source: "model", target: "branch" },
];

export function WorkflowNodeCanvasDemo({ compact = false }: { compact?: boolean }) {
  return (
    <WorkflowNodeCanvas
      defaultNodes={NODES}
      defaultEdges={EDGES}
      className={compact ? "[&>div:last-child]:h-[320px]" : undefined}
    />
  );
}
