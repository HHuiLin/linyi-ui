import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "scroll-area",
  section: "ui",
  code: "U.23",
  name: "滚动容器",
  summary: "基于 Base UI ScrollArea 原语，提供克制的细滚动条与纵向、横向、双向滚动支持。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "容器表面",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "well", label: "内嵌槽" },
        { value: "plain", label: "透明" },
      ],
      defaultValue: "surface",
    },
    {
      key: "orientation",
      label: "滚动方向",
      type: "select",
      options: [
        { value: "vertical", label: "纵向" },
        { value: "horizontal", label: "横向" },
      ],
      defaultValue: "vertical",
    },
  ],
  specs: [
    {
      label: "克制细滑块",
      content: "静止时自动隐匿不占布局空间，仅在指针悬停或滚动过程中柔和浮现，跨平台视觉一致。",
    },
    {
      label: "多方向支持",
      content: "支持纵向、横向与双向同时滚动，并自动保留原生惯性滚动与触控板手势体验。",
    },
    {
      label: "滚动隔离",
      content: "默认启用 overscroll-contain，防止嵌套滚动面板触底时意外带动外层页面滚动。",
    },
  ],
};
