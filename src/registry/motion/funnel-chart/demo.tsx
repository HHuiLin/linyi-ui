"use client";

import { FunnelChart, type FunnelChartProps } from "./component";

export interface FunnelChartDemoProps {
  variant?: FunnelChartProps["variant"];
  rowHeight?: number;
  compact?: boolean;
}

const STEPS = [
  { label: "访问组件页", value: 48200 },
  { label: "复制安装命令", value: 12650 },
  { label: "完成首次安装", value: 7340 },
  { label: "查看 Pro 区块", value: 2180 },
  { label: "完成授权", value: 386 },
];

export function FunnelChartDemo({ variant = "surface", rowHeight = 44, compact = false }: FunnelChartDemoProps) {
  return (
    <FunnelChart
      className="max-w-[520px]"
      variant={variant}
      rowHeight={compact ? 36 : rowHeight}
      title={compact ? undefined : "本月转化"}
      subtitle={compact ? undefined : "悬停、轻点或用 Tab 聚焦某一步查看转化率"}
      steps={compact ? STEPS.slice(0, 4) : STEPS}
    />
  );
}
