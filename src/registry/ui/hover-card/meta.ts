import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "hover-card",
  section: "ui",
  code: "U.18",
  name: "悬停预览卡",
  summary: "基于 Base UI PreviewCard 原语，支持延迟展开、安全指针移入区与链接资料预览。",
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
      label: "延迟与安全区",
      content: "默认配置 280ms 展开延迟与 180ms 关闭缓冲，指针移入卡片内部时保持稳定停留不闪烁。",
    },
    {
      label: "键盘可访问",
      content: "支持通过 Tab 聚焦链接触发展开，按 Escape 即可关闭，不阻断页面正常浏览节奏。",
    },
    {
      label: "轻量卡片容器",
      content: "复用统一毛玻璃面板与发丝细描边，适合成员名片、文档摘要与组件规格预览。",
    },
  ],
};
