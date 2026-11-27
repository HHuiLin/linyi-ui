import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tabs",
  section: "ui",
  code: "U.05",
  name: "标签页",
  summary: "基于 Base UI Tabs 与原生滑块指示器，支持胶囊、分段与下划线三种形态。",
  tier: "free",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "形态",
      type: "select",
      options: [
        { value: "pill", label: "胶囊" },
        { value: "segmented", label: "分段" },
        { value: "line", label: "下划线" },
      ],
      defaultValue: "pill",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
      ],
      defaultValue: "md",
    },
  ],
  specs: [
    { label: "平滑指示器", content: "基于 Base UI Tabs.Indicator 原生测量变量驱动滑动，多实例零 ID 冲突。" },
    { label: "键盘导航", content: "支持左右方向键切换焦点并同步激活面板，自动管理 roving tabindex。" },
    { label: "深浅主题", content: "激活态使用语义背景与微弱阴影令牌，暖曜石深色模式下无刺眼白边。" },
  ],
};
