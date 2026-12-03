import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tabs",
  section: "ui",
  code: "U.05",
  name: "标签页",
  summary: "基于 Base UI Tabs，支持胶囊、分段与下划线三种形态，指示条跟当前标签走。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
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
    { label: "指示条", content: "当前标签上的指示条用共享布局滑到下一项，位置和宽窄一起过去。系统开启减少动态效果时直接到位。" },
    { label: "键盘导航", content: "支持左右方向键切换焦点并同步激活面板，自动管理 roving tabindex。" },
    { label: "深浅主题", content: "激活态使用语义背景与微弱阴影令牌，暖曜石深色模式下无刺眼白边。" },
  ],
};
