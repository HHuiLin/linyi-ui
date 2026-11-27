import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "定价与授权 — Linyi UI",
  description:
    "Linyi UI Free 开源版与 Pro 一次买断、Team 团队席位授权方案、成本估算器与能力对比矩阵。",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
