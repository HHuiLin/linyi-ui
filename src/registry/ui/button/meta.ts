import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "button",
  section: "ui",
  code: "U.01",
  name: "按钮",
  summary: "默认 1px 细描边平面触感按钮，支持克制按压微收缩与 Base UI render 多态渲染。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "surface", label: "默认" },
        { value: "dark", label: "墨色" },
        { value: "accent", label: "朱砂" },
        { value: "clear", label: "描边" },
        { value: "ghost", label: "轻量" },
        { value: "danger", label: "危险" },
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
    {
      key: "radius",
      label: "圆角",
      type: "select",
      options: [
        { value: "rect", label: "圆角" },
        { value: "pill", label: "胶囊" },
      ],
      defaultValue: "rect",
    },
    { key: "loading", label: "加载态", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "变体体系", content: "默认 1px 细描边纯平材质，涵盖默认、墨色、朱砂、描边、轻量与危险 6 种变体及 5 种尺寸，并导出 buttonVariants。" },
    { label: "触感与多态", content: "按压提供克制的 scale(0.975) 物理微收缩；支持 Base UI render 属性无缝渲染为链接或自定义组件。" },
    { label: "职责分离", content: "常规界面操作默认使用本组件；薄液态玻璃与 1px 边框流光统一收口至 LiquidGlassButton 用于少量主按钮。" },
  ],
};
