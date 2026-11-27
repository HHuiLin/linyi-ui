import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "完整模板 — Linyi UI",
  description: "基于 Linyi UI 组合的 AI 产品官网、AI 代理工作台、SaaS 数据控制台与东方器物品牌官网完整交互模板。",
};

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
