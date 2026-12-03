import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "accordion",
  section: "ui",
  code: "U.21",
  name: "折叠面板",
  summary: "基于 Base UI Accordion 原语，支持单选与多选展开，测量精确高度平滑过渡无抖动。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "surface", label: "宣纸面" },
        { value: "separated", label: "分卡式" },
        { value: "line", label: "发丝线" },
      ],
      defaultValue: "surface",
    },
    { key: "multiple", label: "允许同时展开多项", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "平滑无抖动",
      content: "直接消费 Base UI 自动测量的 --accordion-panel-height 变量完成展开与收起，杜绝内容裁切与高度跳变。",
    },
    {
      label: "单选与多选",
      content: "通过 multiple 属性即可在手风琴单展与多展模式间切换，兼容受控与非受控状态。",
    },
    {
      label: "三种视觉容器",
      content: "提供宣纸整体面、分卡式与极简发丝线三种变体，适配常见问题、侧栏配置与属性折叠。",
    },
  ],
};
