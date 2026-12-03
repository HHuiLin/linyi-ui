import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "number-field",
  section: "ui",
  code: "U.15",
  name: "数字步进器",
  summary: "基于 Base UI NumberField 原语，支持步进增减、标签横向拖拽微调、等宽数字与边界钳制。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "背景",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "well", label: "内嵌槽" },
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
    { key: "invalid", label: "校验错误", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "多方式微调",
      content: "支持步进按钮、键盘上下方向键（配合 Shift/Alt 大小步长）及按住标签横向拖拽微调数值。",
    },
    {
      label: "边界钳制",
      content: "严格遵守 min、max 与 step 约束，触达边界时自动禁用对应步进按钮并降低透明度。",
    },
    {
      label: "等宽对齐",
      content: "输入区域默认启用 tabular-nums 等宽数字，连续增减时字宽零抖动。",
    },
  ],
};
