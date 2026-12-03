import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "input",
  section: "ui",
  code: "U.02",
  name: "输入框",
  summary: "基于 Base UI Input 原语，统一三档高度与前后缀插槽。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority"],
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
    { key: "invalid", label: "校验错误", type: "toggle", defaultValue: false },
    { key: "success", label: "校验通过", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "底层原语", content: "基于 @base-ui/react/input 构建，完整兼容 Field 状态属性与原生表单校验。" },
    { label: "几何阶梯", content: "高度与按钮严格对齐 32px / 36px / 42px，避免表单行内高低错位。" },
    {
      label: "状态反馈",
      content: "悬停加深边框，聚焦为朱砂焦点环。变成错误时轻晃一次并改用红色描边。传入 success 时在右侧画出对勾。",
    },
  ],
};
