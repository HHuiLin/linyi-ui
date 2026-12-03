import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "input-group",
  section: "ui",
  code: "U.46",
  name: "输入组",
  summary: "前缀、后缀和按钮与输入框排在同一行，点文字或图标会把焦点送进输入框。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: ["button", "cn", "linyi-theme"],
  params: [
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
    { key: "invalid", label: "错误", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "插件对齐",
      content: "前缀、后缀、按钮和按键与输入框同一行。放在上方或下方时，整组改成纵向。",
    },
    {
      label: "点插件聚焦",
      content: "点插件里的文字或图标，焦点进入输入框。点到按钮时，仍触发按钮自己的点击。",
    },
    {
      label: "错误轻晃",
      content: "从有效变成错误时整组横向轻晃一次，边框换成危险色。减弱动效时不晃。",
    },
  ],
};
