import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "command-palette-block",
  section: "blocks",
  code: "B.05",
  name: "命令面板",
  summary: "实时过滤组件与快捷操作的键盘面板。",
  tier: "free",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "实时分组过滤",
      content: "输入关键字即时匹配组件与操作分组，无匹配项时呈现清晰的空状态与重置提示。",
    },
    {
      label: "完整键盘导航",
      content: "支持 ArrowUp / ArrowDown 循环切换高亮项、Enter 确认执行与鼠标悬停焦点同步。",
    },
    {
      label: "执行反馈条",
      content: "触发任意命令后在面板底部即时反馈已执行的指令名称与对应快捷键标记。",
    },
  ],
};
