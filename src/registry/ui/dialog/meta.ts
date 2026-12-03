import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dialog",
  section: "ui",
  code: "U.07",
  name: "对话框",
  summary: "基于 Base UI Dialog 原语，Portal 渲染、自动焦点锁定与 Esc 关闭。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["button", "input", "select"],
  params: [{ key: "showClose", label: "右上角关闭按钮", type: "toggle", defaultValue: true }],
  specs: [
    { label: "焦点与滚动", content: "打开时自动锁定焦点与背景滚动，关闭后精准还原焦点至触发按钮。" },
    { label: "Portal 与嵌套浮层", content: "通过 Portal 脱离父级裁切；浮层层级高于模态层，对话框内的选择、下拉与提示不被遮挡，选中选项不会误关对话框。" },
    { label: "同心圆角", content: "20px 外壳配 1px 细描边与轻磨砂遮罩，保持克制层次感。" },
  ],
};
