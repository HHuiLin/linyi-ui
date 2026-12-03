import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "toggle-group",
  section: "ui",
  code: "U.22",
  name: "切换按钮组",
  summary: "基于 Base UI Toggle 与 ToggleGroup 原语，覆盖工具栏单选、多选与图标组切换场景。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "surface", label: "凹槽面" },
        { value: "outline", label: "描边强调" },
        { value: "ghost", label: "轻量反色" },
      ],
      defaultValue: "surface",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
      ],
      defaultValue: "md",
    },
    { key: "multiple", label: "支持多选", type: "toggle", defaultValue: true },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "单选与多选",
      content: "通过 multiple 属性在互斥视图切换与多态工具栏（如加粗/斜体/下划线）间自由切换。",
    },
    {
      label: "方向键循环",
      content: "内置 roving tabindex 与方向键循环焦点控制，完整暴露 aria-pressed 状态供辅助技术读取。",
    },
    {
      label: "按压微缩反馈",
      content: "同步提供独立 Toggle 按钮与 ToggleGroup 组合容器，点击呈现克制物理微缩触感。",
    },
  ],
};
