import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dropdown-menu",
  section: "ui",
  code: "U.08",
  name: "下拉菜单",
  summary: "基于 Base UI Menu 原语，支持 Portal 防裁切、勾选条目与键盘高亮。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["button"],
  params: [
    {
      key: "align",
      label: "对齐",
      type: "select",
      options: [
        { value: "start", label: "左对齐" },
        { value: "center", label: "居中" },
        { value: "end", label: "右对齐" },
      ],
      defaultValue: "start",
    },
  ],
  specs: [
    { label: "智能防裁切", content: "Portal + Positioner 自动计算屏幕边界与翻转方向，告别卡片内裁切。" },
    { label: "完整菜单原语", content: "涵盖分组标题、分隔线、CheckboxItem 勾选项、危险项与等宽快捷键。" },
    { label: "键盘交互", content: "支持上下方向键高亮、首字母匹配检索、回车触发与 Esc 还原焦点。" },
  ],
};
