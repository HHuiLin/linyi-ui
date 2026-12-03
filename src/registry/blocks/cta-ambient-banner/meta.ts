import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "cta-ambient-banner",
  section: "blocks",
  code: "B.26",
  name: "文末转化横幅",
  summary: "页面结尾的转化横幅，浅色宣纸与深色曜石两种表面，带 1px 边界追光与流光轨。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["spotlight-card", "border-beam"],
  params: [
    {
      key: "surface",
      label: "表面",
      type: "select",
      options: [
        { value: "paper", label: "浅色宣纸" },
        { value: "obsidian", label: "深色曜石" },
      ],
      defaultValue: "paper",
    },
    {
      key: "effect",
      label: "边界光效",
      type: "select",
      options: [
        { value: "both", label: "追光与流光" },
        { value: "spotlight", label: "只追光" },
        { value: "beam", label: "只流光" },
        { value: "none", label: "关闭" },
      ],
      defaultValue: "both",
    },
  ],
  specs: [
    { label: "双表面", content: "paper 使用浅色表面，obsidian 使用反色表面，次按钮按表面换成对应描边样式。" },
    { label: "边界光效", content: "组合 spotlight-card 与 border-beam，追光只写 CSS 变量，流光走关键帧，可单独关闭。" },
    { label: "宽窄排版", content: "按自身宽度在居中堆叠与左文右按钮之间切换，窄屏主按钮高 40px。" },
  ],
};
