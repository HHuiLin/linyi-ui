"use client";

import * as React from "react";
import {
  BarChart,
  type BarChartDatum,
  type BarChartSeries,
} from "./component";

const SERIES: BarChartSeries[] = [
  { key: "api", label: "API 调用", colorIndex: 1 },
  { key: "edge", label: "边缘渲染", colorIndex: 2 },
];

const DATA: BarChartDatum[] = [
  { label: "周一", values: { api: 1420, edge: 860 } },
  { label: "周二", values: { api: 1780, edge: 1020 } },
  { label: "周三", values: { api: 1640, edge: 940 } },
  { label: "周四", values: { api: 2150, edge: 1280 } },
  { label: "周五", values: { api: 2490, edge: 1460 } },
  { label: "周六", values: { api: 1890, edge: 1120 } },
];

export function BarChartDemo({
  layout = "grouped",
  showGrid = true,
  compact = false,
}: {
  layout?: "grouped" | "stacked";
  showGrid?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "w-full max-w-[300px]" : "w-full max-w-[480px]"}>
      <BarChart
        title="周吞吐分布"
        subtitle={compact ? undefined : "单位：千次请求 · 点击图例可过滤系列"}
        data={compact ? DATA.slice(0, 5) : DATA}
        series={SERIES}
        layout={layout}
        showGrid={showGrid}
        height={compact ? 156 : 210}
      />
    </div>
  );
}
