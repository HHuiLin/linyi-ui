import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bar-chart",
  section: "motion",
  code: "M.30",
  name: "交互柱状图",
  summary: "消费 --chart-1..8 语义色板的交互柱状图，支持分组与堆叠模式、发丝网格、动态悬浮提示与容器自适应。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "class-variance-authority"],
  registryDependencies: ["cn", "motion", "sound", "linyi-theme"],
  params: [
    {
      key: "layout",
      label: "排列模式",
      type: "select",
      options: [
        { value: "grouped", label: "分组对比" },
        { value: "stacked", label: "堆叠汇总" },
      ],
      defaultValue: "grouped",
    },
    {
      key: "showGrid",
      label: "发丝网格",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "多主题图表色板",
      content: "零硬编码色值，全量消费 --chart-1 至 --chart-8 语义变量，浅色和深色都跟着走。",
    },
    {
      label: "合成层生长动效",
      content: "柱体以 scaleY 合成层属性平滑展开，支持点击图例开关系列、指针/键盘定位查看详细数值。",
    },
    {
      label: "自适应宽窄容器",
      content: "内置 ResizeObserver 动态测量画布宽度，坐标标签与悬浮提示在手机与桌面视口下均保持清晰不拉伸。",
    },
  ],
};
