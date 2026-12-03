import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "skeleton",
  section: "ui",
  code: "U.28",
  name: "骨架屏",
  summary: "轻量语义化加载占位原语，支持文本行、圆角块与圆形头像占位并遵循减弱动效偏好。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    { key: "animated", label: "呼吸脉动", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "三种基础形状",
      content: "内置 line、rect 与 circle 变体，可自由组合卡片、列表与表格加载骨架结构。",
    },
    {
      label: "无障碍静默",
      content: "默认标记 aria-hidden，避免屏幕阅读器重复播报无意义的占位节点。",
    },
    {
      label: "减弱动效兼容",
      content: "脉动动画仅调整透明度，并在系统开启减弱动效时自动停止闪烁。",
    },
  ],
};
