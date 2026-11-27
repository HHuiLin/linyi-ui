import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dialog",
  section: "ui",
  code: "U.07",
  name: "对话框",
  summary: "基于 Base UI Dialog 原语，Portal 渲染、自动焦点锁定与 Esc 关闭。",
  tier: "free",
  featuredHome: true,
  dependencies: ["@base-ui/react", "lucide-react"],
  registryDependencies: ["button", "input"],
  params: [{ key: "showClose", label: "右上角关闭按钮", type: "toggle", defaultValue: true }],
  specs: [
    { label: "焦点与滚动", content: "打开时自动锁定焦点与背景滚动，关闭后精准还原焦点至触发按钮。" },
    { label: "Portal 防裁切", content: "通过 Base UI Portal 脱离父级 overflow 裁切，支持任意嵌套容器。" },
    { label: "同心圆角", content: "20px 外壳配 1px 细描边与轻磨砂遮罩，保持克制层次感。" },
  ],
};
