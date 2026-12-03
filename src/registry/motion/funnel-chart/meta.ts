import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "funnel-chart",
  section: "motion",
  code: "M.49",
  name: "交互转化漏斗图",
  summary: "按数值比例绘制的转化漏斗，悬停或聚焦某一步时显示较上一步与累计的转化率，不依赖图表库。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "表面",
      type: "select",
      options: [
        { value: "surface", label: "卡片" },
        { value: "well", label: "内凹" },
      ],
      defaultValue: "surface",
    },
    { key: "rowHeight", label: "层高", type: "range", min: 32, max: 64, step: 4, unit: "px", defaultValue: 44 },
  ],
  specs: [
    {
      label: "零依赖 SVG",
      content: "宽度按数值比例换算，相邻两层用梯形相连，颜色取 --chart-1..8，入场只动 scaleX 与 opacity。",
    },
    {
      label: "转化率",
      content: "每一步显示较上一步的转化率，底部汇总累计转化；activeIndex 可受控，与表格或筛选联动。",
    },
    {
      label: "触屏与键盘",
      content: "图形区设置 touch-pan-y，不挡页面滚动；右侧每一步都是按钮，Tab 聚焦时读屏读出数值与两项转化率。",
    },
  ],
};
