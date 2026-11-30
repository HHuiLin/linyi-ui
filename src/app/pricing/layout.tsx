import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "定价与授权",
  description:
    "Linyi UI 免费组件与 Pro 一次买断、团队席位、成本估算和授权对比。",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
