"use client";

import * as React from "react";
import { LineChart, type LineChartCurve, type LineChartSeries } from "./component";

const MONTHS = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月", "7 月", "8 月", "9 月", "10 月", "11 月", "12 月"];

const BATCHES: LineChartSeries[][] = [
  [
    { key: "revenue", label: "营收", colorIndex: 1, values: [42, 48, 46, 55, 61, 58, 66, 72, 69, 78, 84, 91] },
    { key: "cost", label: "成本", colorIndex: 3, values: [30, 32, 35, 36, 38, 41, 40, 44, 47, 46, 50, 52] },
    { key: "profit", label: "利润", colorIndex: 2, values: [12, 16, 11, 19, null, 17, 26, 28, 22, 32, 34, 39] },
  ],
  [
    { key: "revenue", label: "营收", colorIndex: 1, values: [38, 41, 50, 52, 49, 63, 70, 68, 75, 80, 79, 88] },
    { key: "cost", label: "成本", colorIndex: 3, values: [28, 31, 33, 39, 37, 40, 43, 45, 44, 49, 51, 50] },
    { key: "profit", label: "利润", colorIndex: 2, values: [10, 10, 17, 13, 12, 23, 27, 23, 31, 31, 28, 38] },
  ],
];

export function LineChartDemo({
  curve = "smooth",
  area = false,
  compact = false,
}: {
  curve?: LineChartCurve;
  area?: boolean;
  compact?: boolean;
}) {
  const [batch, setBatch] = React.useState(0);
  return (
    <div className={compact ? "w-full max-w-[320px]" : "w-full max-w-[540px]"}>
      <LineChart
        title="经营走势"
        subtitle={compact ? undefined : "单位：万元 · 方向键逐月读数，5 月利润未入账"}
        categories={compact ? MONTHS.slice(0, 8) : MONTHS}
        series={compact ? BATCHES[batch].map((s) => ({ ...s, values: s.values.slice(0, 8) })) : BATCHES[batch]}
        curve={curve}
        area={area}
        height={compact ? 160 : 240}
        valueFormatter={(v) => `${v} 万`}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setBatch((b) => (b + 1) % BATCHES.length)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            换一年的数据
          </button>
        </div>
      )}
    </div>
  );
}
