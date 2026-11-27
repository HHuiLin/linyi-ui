import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "button",
  section: "ui",
  code: "U.01",
  name: "按钮",
  summary: "默认无材质、1px 细描边与零形变色阶反馈的基础按钮。",
  tier: "free",
  featuredHome: true,
  dependencies: ["class-variance-authority", "lucide-react"],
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
    { label: "变体体系", content: "默认无材质纯平，涵盖默认、墨色、朱砂、描边、轻量与危险 6 种变体及 5 种尺寸。" },
    { label: "零形变反馈", content: "外框不缩放、不上浮、不压扁，通过 140ms 悬停明度过渡与 40ms 按压收暗建立触感。" },
    { label: "职责分离", content: "常规界面操作默认使用本组件；液态玻璃材质统一收口至 LiquidGlassButton 用于少量主按钮。" },
  ],
};
