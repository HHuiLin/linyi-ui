import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "depth-heatmap",
  section: "motion",
  code: "M.97",
  name: "深度热力图",
  summary: "价位 × 时间的挂单量热力图，叠一条成交价轨迹；推进一列时整体左移一格，方向键在格子间游走读数。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  specs: [
    {
      label: "令牌混出的六档色阶",
      content: "从凹槽底色过渡到靛青再到赭黄，全部用 color-mix 由图表色混出，浅色和深色主题都可读；可固定色阶上限，避免推进时整张图忽明忽暗。",
    },
    {
      label: "推进左移",
      content: "最早一列被挤掉时，整块先回到推进前的位置再滑到原处，格子颜色变化走 0.28 秒减速曲线；右侧价位轴用反色标出最新成交价所在行。",
    },
    {
      label: "网格游走",
      content: "整张图只占一个 Tab 停靠点，方向键逐格移动，Home 和 End 到行首尾，Escape 收起读数。触屏滑过不弹读数，轻点才显示。",
    },
  ],
};
