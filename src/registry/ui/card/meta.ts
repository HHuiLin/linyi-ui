import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "card",
  section: "ui",
  code: "U.24",
  name: "卡片容器",
  summary: "语义化复合卡片容器，支持宣纸面、内嵌槽、可交互态、同心圆角与多态 render 组合。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "表面形态",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "well", label: "内嵌槽" },
        { value: "interactive", label: "可交互卡片" },
      ],
      defaultValue: "surface",
    },
    {
      key: "padding",
      label: "内边距",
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
      label: "同心圆角",
      content: "外层统一使用 rounded-panel（20px），内部槽区衔接 rounded-well（12px），保持视觉几何一致。",
    },
    {
      label: "语义子结构",
      content: "拆分为 CardHeader、CardTitle、CardDescription、CardAction、CardContent 与 CardFooter 六个清晰插槽。",
    },
    {
      label: "多态组合",
      content: "接入 Base UI useRender，可将可交互卡片直接渲染为链接或按钮元素而无需嵌套包装层。",
    },
  ],
};
