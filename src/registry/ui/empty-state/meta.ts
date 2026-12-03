import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "empty-state",
  section: "ui",
  code: "U.29",
  name: "空状态",
  summary: "结构化空态容器原语，组合图标、标题、说明与引导操作，适配列表筛选无结果与初始化视图。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "容器表面",
      type: "select",
      options: [
        { value: "well", label: "虚线内嵌槽" },
        { value: "surface", label: "宣纸卡片" },
        { value: "plain", label: "透明容器" },
      ],
      defaultValue: "well",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "紧凑" },
        { value: "md", label: "标准" },
        { value: "lg", label: "宽松" },
      ],
      defaultValue: "md",
    },
  ],
  specs: [
    {
      label: "克制结构",
      content: "将空态拆分为图标、标题、说明与操作区四个插槽，保持视觉克制并给出明确下一步动作。",
    },
    {
      label: "三档密度",
      content: "提供 sm、md、lg 三种留白尺度，可嵌入侧栏列表、数据表格或整页空画布。",
    },
    {
      label: "表面一致",
      content: "复用同心圆角与语义描边令牌，浅色和深色下都有清晰层次。",
    },
  ],
};
