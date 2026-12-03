import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "textarea",
  section: "ui",
  code: "U.13",
  name: "多行文本域",
  summary: "支持自动增高、字数统计、底部辅助槽与多表面变体的多行输入组件。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "背景",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "well", label: "内嵌槽" },
        { value: "ghost", label: "轻量" },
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
    { key: "autoResize", label: "自动增高", type: "toggle", defaultValue: true },
    { key: "showCount", label: "字数统计", type: "toggle", defaultValue: true },
    { key: "invalid", label: "校验错误", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "自动增高",
      content: "支持按 minRows 至 maxRows 自动贴合内容高度，超出上限后自动切换内部纵向滚动。",
    },
    {
      label: "字数与底栏",
      content: "内置等宽数字字数统计与上限状态提示，并预留底部插槽承载快捷提示或辅助操作。",
    },
    {
      label: "表面一致",
      content: "完整对齐 Input 的宣纸面、内嵌槽与轻量变体，同步支持 ref 透传与错误态语义描边。",
    },
  ],
};
