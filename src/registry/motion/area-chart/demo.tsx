"use client";

import * as React from "react";
import {
  AreaChart,
  type AreaChartDatum,
  type AreaChartSeries,
} from "./component";

const SERIES: AreaChartSeries[] = [
  { key: "tokens", label: "输入 Token", colorIndex: 1 },
  { key: "cached", label: "命中缓存", colorIndex: 3 },
];

const DATA: AreaChartDatum[] = [
  { label: "00:00", values: { tokens: 1200, cached: 640 } },
  { label: "04:00", values: { tokens: 980, cached: 590 } },
  { label: "08:00", values: { tokens: 1840, cached: 1120 } },
  { label: "12:00", values: { tokens: 2620, cached: 1710 } },
  { label: "16:00", values: { tokens: 2940, cached: 2040 } },
  { label: "20:00", values: { tokens: 2310, cached: 1680 } },
  { label: "24:00", values: { tokens: 2760, cached: 2150 } },
];

export function AreaChartDemo({
  smooth = true,
  showGrid = true,
  compact = false,
}: {
  smooth?: boolean;
  showGrid?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "w-full max-w-[300px]" : "w-full max-w-[480px]"}>
      <AreaChart
        title="上下文缓存命中趋势"
        subtitle={compact ? undefined : "滑动查看各时段输入与缓存占比"}
        data={DATA}
        series={SERIES}
        smooth={smooth}
        showGrid={showGrid}
        height={compact ? 156 : 210}
      />
    </div>
  );
}
