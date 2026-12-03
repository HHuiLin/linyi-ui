import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "field",
  section: "ui",
  code: "U.14",
  name: "表单字段",
  summary: "基于 Base UI Field 与 Form 原语，自动关联标签、辅助说明、错误播报与外部校验状态。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "输入框背景",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "well", label: "内嵌槽" },
      ],
      defaultValue: "surface",
    },
    {
      key: "validationMode",
      label: "校验时机",
      type: "select",
      options: [
        { value: "onBlur", label: "失焦校验" },
        { value: "onChange", label: "实时校验" },
        { value: "onSubmit", label: "提交校验" },
      ],
      defaultValue: "onBlur",
    },
    { key: "disabled", label: "禁用表单", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "无障碍自动关联",
      content: "自动绑定 label、aria-describedby 与 aria-invalid，辅助技术可直接读取字段说明与校验错误。",
    },
    {
      label: "兼容主流校验方案",
      content: "Form 原生支持 errors 字段映射，可直接对接 Zod、Valibot 或服务端返回的字段级错误对象。",
    },
    {
      label: "多态组合",
      content: "FieldControl 支持 render 属性组合任意自定义控件，自动同步 touched、dirty 与 invalid 状态。",
    },
  ],
};
