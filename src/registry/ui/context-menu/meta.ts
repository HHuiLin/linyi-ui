import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "context-menu",
  section: "ui",
  code: "U.20",
  name: "右键菜单",
  summary: "基于 Base UI ContextMenu 原语，支持分组、快捷键标注、子菜单、勾选与单选项。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [],
  specs: [
    {
      label: "完整菜单能力",
      content: "支持分组标题、多级子菜单、复选开关项、单选组与危险操作项，视觉与下拉菜单完全一致。",
    },
    {
      label: "边界自动避让",
      content: "在指针右键坐标弹出，靠近视口右缘或底缘时自动翻转，避免菜单被裁切。",
    },
    {
      label: "键盘无障碍",
      content: "支持上下方向键游走、右方向键展开子菜单、回车执行与 Escape 退出。",
    },
  ],
};
