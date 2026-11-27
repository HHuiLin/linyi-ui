import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Linyi Pro — 光学液态玻璃与高工艺组件合集",
  description:
    "探索 Linyi UI 全部 Pro 光学动效、AI 代理与整页复合区块的实时交互预览、工程架构与买断授权。",
};

export default function ProLayout({ children }: { children: React.ReactNode }) {
  return children;
}
