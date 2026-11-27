import type { Metadata } from "next";
import { ComponentsShell } from "@/components/components-shell";
import { SectionCatalogClient } from "@/app/components/[section]/section-catalog-client";

export const metadata: Metadata = {
  title: "业务区块",
  description: "Linyi UI 整页与复合业务区块目录，含数据表格、定价矩阵、认证面板、指标大屏与工作区布局。",
};

export default function BlocksCatalogPage() {
  return (
    <ComponentsShell>
      <SectionCatalogClient rawSection="blocks" />
    </ComponentsShell>
  );
}
