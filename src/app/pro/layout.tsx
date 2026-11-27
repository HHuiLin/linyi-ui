import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Linyi Pro 组件与模板合集",
  description:
    "探索 Linyi UI 全部 Pro 东方雅集器物材质、动效组件、AI 代理套件、业务区块与 4 套完整交互整站模板的在线预览与源码交付。",
};

export default function ProLayout({ children }: { children: React.ReactNode }) {
  return children;
}
