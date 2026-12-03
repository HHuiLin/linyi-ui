"use client";

import * as React from "react";
import { CompositionChart, type CompositionSeries, type CompositionView } from "./component";

const PERIODS = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月", "7 月", "8 月"];

const SERIES: CompositionSeries[] = [
  { key: "search", label: "搜索", colorIndex: 3, values: [4200, 4400, 4100, 3900, 3800, 3600, 3500, 3300] },
  { key: "social", label: "社交", colorIndex: 5, values: [1800, 2100, 2600, 3000, 3300, 3700, 4100, 4500] },
  { key: "direct", label: "直接访问", colorIndex: 6, values: [2600, 2500, 2500, 2400, 2500, 2400, 2300, 2400] },
  { key: "email", label: "邮件", colorIndex: 4, values: [900, 800, null, 700, 760, 680, 620, 600] },
  { key: "ads", label: "广告", colorIndex: 1, values: [1200, 1500, 1400, 1700, 1600, 1900, 2000, 2100] },
];

export function CompositionChartDemo({ view = "bar", compact = false }: { view?: CompositionView; compact?: boolean }) {
  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[620px]"}>
      <CompositionChart
        key={view}
        title="访问来源构成"
        periods={compact ? PERIODS.slice(-5) : PERIODS}
        series={compact ? SERIES.map((s) => ({ ...s, values: s.values.slice(-5) })) : SERIES}
        defaultView={view}
        height={compact ? 150 : 220}
        valueFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
      />
    </div>
  );
}
