"use client";

import * as React from "react";
import { SankeyChart, type SankeyLink, type SankeyNode } from "./component";

const NODES: SankeyNode[] = [
  { id: "search", label: "搜索", colorIndex: 3 },
  { id: "social", label: "社交", colorIndex: 5 },
  { id: "direct", label: "直接访问", colorIndex: 6 },
  { id: "signup", label: "注册", colorIndex: 1 },
  { id: "bounce", label: "离开", colorIndex: 8 },
  { id: "trial", label: "试用", colorIndex: 4 },
  { id: "paid", label: "付费", colorIndex: 2 },
  { id: "churn", label: "流失", colorIndex: 7 },
];

const BATCHES: SankeyLink[][] = [
  [
    { source: "search", target: "signup", value: 520 },
    { source: "search", target: "bounce", value: 380 },
    { source: "social", target: "signup", value: 260 },
    { source: "social", target: "bounce", value: 340 },
    { source: "direct", target: "signup", value: 310 },
    { source: "direct", target: "bounce", value: 90 },
    { source: "signup", target: "trial", value: 720 },
    { source: "signup", target: "churn", value: 370 },
    { source: "trial", target: "paid", value: 410 },
    { source: "trial", target: "churn", value: 310 },
  ],
  [
    { source: "search", target: "signup", value: 610 },
    { source: "search", target: "bounce", value: 300 },
    { source: "social", target: "signup", value: 380 },
    { source: "social", target: "bounce", value: 260 },
    { source: "direct", target: "signup", value: 280 },
    { source: "direct", target: "bounce", value: 120 },
    { source: "signup", target: "trial", value: 900 },
    { source: "signup", target: "churn", value: 370 },
    { source: "trial", target: "paid", value: 560 },
    { source: "trial", target: "churn", value: 340 },
  ],
];

export function SankeyChartDemo({ showValues = true, compact = false }: { showValues?: boolean; compact?: boolean }) {
  const [batch, setBatch] = React.useState(0);
  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[600px]"}>
      <SankeyChart
        title="注册转化流向"
        subtitle={compact ? undefined : "单位：人 · 悬停或 Tab 进入后用方向键查看节点"}
        nodes={NODES}
        links={BATCHES[batch]}
        showValues={showValues && !compact}
        height={compact ? 180 : 300}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setBatch((b) => (b + 1) % BATCHES.length)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            切到下个月
          </button>
        </div>
      )}
    </div>
  );
}
