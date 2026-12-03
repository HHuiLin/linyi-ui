import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "color-selector",
  section: "motion",
  code: "M.14",
  name: "色相选择器",
  summary: "多色相实时切换并输出对应 Hex 与 RGB 令牌。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "令牌双输出",
      content: "实时解析所选色值，同步输出标准 Hex 与 RGB 令牌并支持一键复制。",
    },
    {
      label: "共享选框",
      content: "外层选择环通过 layoutId 在色板间以弹性插值滑动过渡，无生硬跳变。",
    },
    {
      label: "键盘导航",
      content: "基于 radiogroup/radio 语义与 roving tabindex，支持左右方向键与 Home/End 切换。",
    },
  ],
};
