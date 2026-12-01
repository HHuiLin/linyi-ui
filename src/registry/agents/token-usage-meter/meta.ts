import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "token-usage-meter",
  section: "agents",
  code: "A.20",
  name: "上下文用量表",
  summary: "显示当前对话已用多少 token、离上限还剩多少，可按输入、输出、缓存命中拆分并附上估算费用。",
  tier: "free",
  isNew: true,
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "bar", label: "条形" },
        { value: "ring", label: "环形" },
      ],
      defaultValue: "bar",
    },
    { key: "usage", label: "用量", type: "range", min: 0, max: 100, step: 1, unit: "%", defaultValue: 62 },
  ],
  specs: [
    {
      label: "分档提示",
      content: "用量超过 70% 变为警示色，超过 90% 变为危险色，提醒用户压缩上下文或新开对话。",
    },
    {
      label: "只改变换",
      content: "条形按累计占比叠层 scaleX，环形只改 strokeDashoffset；数字用等宽字体，12.4k、1.25M 自动换算。",
    },
    {
      label: "读屏",
      content: "整体为 role=meter，aria-valuetext 读出「已用 124k，上限 200k，62%」。",
    },
  ],
};
