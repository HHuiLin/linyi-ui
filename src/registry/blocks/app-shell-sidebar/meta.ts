import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "app-shell-sidebar",
  section: "blocks",
  code: "B.28",
  name: "多级侧栏应用壳",
  summary: "后台应用外壳：工作区切换器、分组多级导航、可折叠图标栏、顶栏面包屑与搜索入口，窄屏改为抽屉。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["dropdown-menu", "sheet"],
  specs: [
    { label: "受控状态", content: "工作区、当前导航项、折叠状态与抽屉开合都可受控，onNavigate 回传条目与点击事件，便于接管路由。" },
    { label: "多级导航", content: "条目可嵌套子项，当前项所在的上级自动展开；折叠为图标栏时点击带子项的条目会先展开侧栏。" },
    { label: "按自身宽度切换", content: "用 ResizeObserver 读取区块宽度，小于 mobileBreakpoint 时侧栏改为左侧抽屉，面包屑只留最后两级。" },
  ],
};
