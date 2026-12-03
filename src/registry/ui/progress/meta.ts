import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "progress",
  section: "ui",
  code: "U.26",
  name: "进度条",
  summary: "基于 Base UI Progress 原语，严格采用 scaleX 合成层缩放驱动填充，零布局重排。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "value",
      label: "当前进度",
      type: "range",
      min: 0,
      max: 100,
      step: 5,
      unit: "%",
      defaultValue: 65,
    },
    {
      key: "tone",
      label: "语义色",
      type: "select",
      options: [
        { value: "accent", label: "朱砂" },
        { value: "solid", label: "墨黑" },
        { value: "success", label: "成功绿" },
        { value: "warning", label: "警示橙" },
        { value: "danger", label: "危险红" },
      ],
      defaultValue: "accent",
    },
    {
      key: "size",
      label: "粗细",
      type: "select",
      options: [
        { value: "sm", label: "细" },
        { value: "md", label: "中" },
        { value: "lg", label: "粗" },
      ],
      defaultValue: "md",
    },
    { key: "indeterminate", label: "不确定态", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "零重排合成层",
      content: "固定宽度 100% 并以 transform: scaleX + origin-left 驱动进度填充，严禁动画 width 引发重排。",
    },
    {
      label: "无障碍播报",
      content: "内置 role=progressbar、aria-valuenow/min/max 与自动格式化百分比标签，完整支持不确定态。",
    },
    {
      label: "多语义色阶",
      content: "提供朱砂、墨黑、成功、警示与危险五种状态填充，自动适配浅深与中性主题。",
    },
  ],
};
