"use client";

import * as React from "react";
import { DonutChart, type DonutChartSegment } from "./component";

const DATA: DonutChartSegment[] = [
  { id: "ui", label: "基础原语", value: 34, colorIndex: 1 },
  { id: "motion", label: "光学与动效", value: 33, colorIndex: 2 },
  { id: "oriental", label: "东方雅集", value: 22, colorIndex: 3 },
  { id: "blocks", label: "业务区块", value: 20, colorIndex: 4 },
  { id: "agents", label: "智能体组件", value: 19, colorIndex: 5 },
];

export function DonutChartDemo({
  thickness = 20,
  showLegend = true,
  compact = false,
}: {
  thickness?: number;
  showLegend?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "w-full max-w-[300px]" : "w-full max-w-[440px]"}>
      <DonutChart
        title="组件目录分布"
        subtitle={compact ? undefined : "悬停扇区或图例查看占比详情"}
        totalLabel="组件总数"
        data={DATA}
        size={compact ? 128 : 164}
        thickness={compact ? Math.min(thickness, 16) : thickness}
        showLegend={showLegend}
      />
    </div>
  );
}
