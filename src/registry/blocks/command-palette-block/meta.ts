import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "command-palette-block",
  section: "blocks",
  code: "B.05",
  name: "命令面板",
  summary: "支持任意自定义分组、自定义图标、内联/受控弹窗双模式与 ⌘K 快捷键的命令面板。",
  tier: "free",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "自由分组与自定义图标",
      content: "解除分组与图标枚举限制，支持任意分组名称、自定义排序及 ReactNode 图标节点。",
    },
    {
      label: "内联与受控弹窗模式",
      content: "支持 inline 与 dialog 双模式，可受控开关并绑定全局 ⌘K / Ctrl+K 快捷键与 Escape 关闭。",
    },
    {
      label: "无障碍组合框键盘导航",
      content: "完整声明 combobox、listbox、aria-activedescendant 与中文输入法组合态回车防护。",
    },
  ],
};
