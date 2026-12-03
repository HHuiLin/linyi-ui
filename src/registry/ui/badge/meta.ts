import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "badge",
  section: "ui",
  code: "U.03",
  name: "徽章",
  summary: "7 种语义状态与可选脉冲指示圆点的轻量标识组件。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "语义",
      type: "select",
      options: [
        { value: "success", label: "成功" },
        { value: "accent", label: "强调" },
        { value: "warning", label: "警告" },
        { value: "danger", label: "危险" },
        { value: "info", label: "信息" },
        { value: "neutral", label: "中性" },
      ],
      defaultValue: "success",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
      ],
      defaultValue: "md",
    },
    { key: "dot", label: "状态圆点", type: "toggle", defaultValue: true },
    { key: "pulse", label: "呼吸动效", type: "toggle", defaultValue: true },
  ],
  specs: [
    { label: "语义色彩", content: "接入 @theme inline 四态语义色（success/warning/danger/info），浅深双主题对比达标。" },
    { label: "动效克制", content: "呼吸动画自动响应 prefers-reduced-motion，系统减弱动态时自动静止。" },
    { label: "零依赖", content: "纯语义 span 与 Tailwind 令牌实现，适用于列表标签、状态行与卡片头部。" },
  ],
};
