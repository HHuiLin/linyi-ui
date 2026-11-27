import type { Metadata } from "next";
import { CATALOG_ITEMS } from "@/data/catalog";
import { AllComponentsClient } from "./all-components-client";

export const metadata: Metadata = {
  title: "全部组件",
  description: `浏览 Linyi UI 全部 ${CATALOG_ITEMS.length} 个 React 组件，按基础原语、动效组件、东方雅集、AI 代理与业务区块实时交互筛选。`,
};

export default function ComponentsIndexPage() {
  return <AllComponentsClient />;
}
