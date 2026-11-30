import type { Metadata } from "next";
import { TEMPLATES } from "@/data/templates";

export const metadata: Metadata = {
  title: "Linyi Pro",
  description: `Linyi Pro 的东方雅集、动效组件、AI 代理、业务区块与 ${TEMPLATES.length} 套整站模板，可在线预览。`,
};

export default function ProLayout({ children }: { children: React.ReactNode }) {
  return children;
}
