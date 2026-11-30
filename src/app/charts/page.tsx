import type { Metadata } from "next";
import { ComponentsShell } from "@/components/components-shell";
import { ChartsClient } from "./charts-client";

export const metadata: Metadata = {
  title: "图表",
  description:
    "Linyi UI 的走势图、柱状图、面积图、环形图与指标墙，使用 8 色语义色板。",
};

export default function ChartsPage() {
  return (
    <ComponentsShell>
      <ChartsClient />
    </ComponentsShell>
  );
}
