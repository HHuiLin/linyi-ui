import type { Metadata } from "next";
import { ComponentsShell } from "@/components/components-shell";
import { ChartsClient } from "./charts-client";

export const metadata: Metadata = {
  title: "数据可视化与图表",
  description:
    "Linyi UI 交互图表与指标套件：迷你走势图、分组堆叠柱状图、平滑面积图、环形占比图与 Bento 指标大屏，消费 8 色语义调色盘。",
};

export default function ChartsPage() {
  return (
    <ComponentsShell>
      <ChartsClient />
    </ComponentsShell>
  );
}
