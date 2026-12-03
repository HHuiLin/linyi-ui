import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "popover",
  section: "ui",
  code: "U.16",
  name: "气泡浮层",
  summary: "基于 Base UI Popover 原语，支持四向锚点定位、可选箭头、平滑缩放与 Escape 关闭。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "side",
      label: "方向",
      type: "select",
      options: [
        { value: "bottom", label: "下方" },
        { value: "top", label: "上方" },
        { value: "left", label: "左侧" },
        { value: "right", label: "右侧" },
      ],
      defaultValue: "bottom",
    },
    { key: "showArrow", label: "显示箭头", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "锚点定位",
      content: "自动感知视口边界并完成翻转与偏移避让，保证浮层在边缘区域仍完整可见。",
    },
    {
      label: "焦点回退",
      content: "按下 Escape 或点击外部区域关闭后，键盘焦点自动回退至触发按钮，符合无障碍规范。",
    },
    {
      label: "合成层过渡",
      content: "仅对 opacity 与 scale 执行 150ms 平滑过渡，避免重排并兼容减弱动效。",
    },
  ],
};
