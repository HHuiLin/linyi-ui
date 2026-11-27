import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "button",
  section: "ui",
  code: "U.01",
  name: "按钮",
  summary: "融合 5 层光学液态玻璃与哑光细描边的多变体基础按钮。",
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
        { value: "accent", label: "朱砂" },
        { value: "clear", label: "原玻" },
        { value: "dark", label: "曜石" },
        { value: "surface", label: "哑光" },
        { value: "ghost", label: "轻量" },
        { value: "danger", label: "危险" },
      ],
      defaultValue: "accent",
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
        { value: "pill", label: "胶囊" },
        { value: "rect", label: "圆角" },
      ],
      defaultValue: "pill",
    },
    { key: "loading", label: "加载态", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "变体体系", content: "通过 cva 管理 6 种材质变体、5 种统一高度尺寸与双圆角形态。" },
    { label: "独立运行", content: "内置局部指针高光坐标计算，零全局依赖，复制单文件即可独立编译运行。" },
    { label: "交互标准", content: "完整支持 loading（aria-busy）、disabled 与高对比 keyboard focus-visible。" },
  ],
};
