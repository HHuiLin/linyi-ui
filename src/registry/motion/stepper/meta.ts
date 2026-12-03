import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "stepper",
  section: "motion",
  code: "M.18",
  name: "自适应步进器",
  summary: "等宽数字滚动增减，带边界阻尼提示。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "方向翻页",
      content: "递增与递减根据步进方向垂直翻动等宽数字，视觉反馈清晰直接。",
    },
    {
      label: "边界阻尼",
      content: "触达最小或最大值时禁用对应按钮，并附带轻量阻尼微震与上下限状态提示。",
    },
    {
      label: "键盘操作",
      content: "内置 spinbutton 语义，聚焦后可使用上下方向键与 Home/End 快捷步进。",
    },
  ],
};
