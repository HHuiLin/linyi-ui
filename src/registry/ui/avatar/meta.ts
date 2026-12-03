import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "avatar",
  section: "ui",
  code: "U.25",
  name: "头像",
  summary: "基于 Base UI Avatar 原语，支持图片加载失败回退、姓名缩写、状态指示点与多尺寸。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "xs", label: "超小" },
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
        { value: "xl", label: "超大" },
      ],
      defaultValue: "md",
    },
    {
      key: "shape",
      label: "形状",
      type: "select",
      options: [
        { value: "circle", label: "圆形" },
        { value: "rounded", label: "圆角矩形" },
      ],
      defaultValue: "circle",
    },
    { key: "showStatus", label: "在线状态点", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "可靠回退",
      content: "基于 @base-ui/react/avatar，图片未就绪或加载失败时平滑展示姓名缩写占位，避免破图闪烁。",
    },
    {
      label: "状态指示点",
      content: "内置 AvatarStatus 子组件，支持 online、busy、away 与 offline 四种语义色指示并自动匹配尺寸。",
    },
    {
      label: "组合兼容",
      content: "尺寸与描边体系与存量 AvatarGroup 保持对齐，可直接用于成员列表、评论与消息气泡。",
    },
  ],
};
