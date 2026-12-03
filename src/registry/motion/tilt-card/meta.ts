import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tilt-card",
  section: "motion",
  code: "M.13",
  name: "微倾斜卡片",
  summary: "低阻尼指针倾斜与顶部 1px 折射反光。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    {
      key: "maxTilt",
      label: "最大倾角",
      type: "range",
      min: 4,
      max: 20,
      step: 2,
      unit: "°",
      defaultValue: 12,
    },
  ],
  specs: [
    {
      label: "阻尼物理",
      content: "通过 useMotionValue 与低阻尼弹簧驱动 rotateX/rotateY，离开卡片后平滑回正。",
    },
    {
      label: "光学细节",
      content: "顶部保留 1px 折射高光沿，并叠加随指针坐标实时移动的微弱镜面反光。",
    },
    {
      label: "减弱动态",
      content: "自动遵循 prefers-reduced-motion，减弱动态模式下关闭三维倾角位移。",
    },
  ],
};
