import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "donut-chart",
  section: "motion",
  code: "M.32",
  name: "交互环形图",
  summary: "基于 --chart-1..8 语义色板的环形占比图，悬停或聚焦弧段即时切换中心等宽总览数值。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "class-variance-authority"],
  registryDependencies: ["cn", "motion", "sound", "linyi-theme"],
  params: [
    {
      key: "thickness",
      label: "环壁厚度",
      type: "range",
      min: 12,
      max: 28,
      step: 2,
      unit: "px",
      defaultValue: 20,
    },
    {
      key: "showLegend",
      label: "右侧图例",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "中心指标联动",
      content: "默认展示汇总总值，悬停或键盘聚焦任意扇区/图例项时平滑切换为该项名称、数值与百分比。",
    },
    {
      label: "零硬编码多主题适配",
      content: "全部扇区使用 --chart-1 至 --chart-8 语义变量，在东方与中性、浅色与深色下保持均衡对比度。",
    },
    {
      label: "响应排布",
      content: "宽容器采用左右并排布局，窄屏容器自动切换为上下居中排布，避免图例挤压变形。",
    },
  ],
};
