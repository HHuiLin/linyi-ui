import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tooltip",
  section: "ui",
  code: "U.10",
  name: "文字提示",
  summary: "基于 Base UI Tooltip 原语，支持延迟组共享、四个方位自动避障与键盘聚焦触发。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "side",
      label: "弹出方向",
      type: "select",
      options: [
        { value: "top", label: "上方" },
        { value: "bottom", label: "下方" },
        { value: "left", label: "左侧" },
        { value: "right", label: "右侧" },
      ],
      defaultValue: "top",
    },
  ],
  specs: [
    { label: "共享延迟组", content: "TooltipProvider 协调相邻触发器，首次悬停平滑延迟，连续移动即刻切换。" },
    { label: "反色高对比", content: "提示框使用暖曜石反色胶囊与 1px 描边，浅/深双主题下均保持清晰可读。" },
    { label: "无障碍触发", content: "同时响应指针悬停与键盘 Tab 聚焦，不遮挡原生点击事件。" },
  ],
};
