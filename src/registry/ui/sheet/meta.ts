import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sheet",
  section: "ui",
  code: "U.19",
  name: "抽屉面板",
  summary: "基于 Base UI Dialog 原语的四方向滑出抽屉，支持底部安全区适配与纯合成层位移动画。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "side",
      label: "滑出方向",
      type: "select",
      options: [
        { value: "right", label: "右侧" },
        { value: "left", label: "左侧" },
        { value: "bottom", label: "底部" },
        { value: "top", label: "顶部" },
      ],
      defaultValue: "right",
    },
    { key: "showClose", label: "关闭按钮", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "四向滑出",
      content: "支持 right / left / bottom / top 四个方向切换，底部抽屉自带指示条与安全区留白。",
    },
    {
      label: "合成层动画",
      content: "仅动画 translate 与 opacity 属性，不触发布局重排，并自动响应减弱动效设置。",
    },
    {
      label: "焦点与滚动锁",
      content: "复用 Base UI Dialog 焦点陷阱与 Escape 关闭机制，主内容区独立纵向滚动。",
    },
  ],
};
