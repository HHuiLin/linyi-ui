import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "number-ticker",
  section: "motion",
  code: "M.19",
  name: "数值滚动",
  summary: "平滑插值过渡的等宽数字计数器。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    {
      label: "弹簧插值",
      content: "基于 useSpring 与 useMotionValueEvent 连续计算帧值，支持自定义刚度与阻尼。",
    },
    {
      label: "等宽对齐",
      content: "启用 tabular-nums 等宽数字与千分位格式化，数值跳动时版面宽度完全稳定。",
    },
    {
      label: "减弱动态",
      content: "检测到 prefers-reduced-motion 时直接更新目标值，跳过连续数字滚动。",
    },
  ],
};
