import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "reaction-picker",
  section: "motion",
  code: "M.83",
  name: "表情回应器",
  summary: "点击展开表情托盘，悬停带速度形变液滴，选中后沿抛物线飞落触发钮并散出火花。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    { key: "showCount", label: "显示计数", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "托盘液滴与波浪抬升",
      content: "表情托盘由触发钮上方展开，精确指针扫过时背景液滴按水平速度拉伸形变，当前项与相邻两项形成轻微波浪抬升并浮出名称胶囊。",
    },
    {
      label: "抛物线飞落与接住回弹",
      content: "选中回应后飞行副本沿抛物线落向触发钮，落定瞬间才接棒切换图标，触发钮压扁回弹并散出八颗该回应主题色火花与滚数。",
    },
    {
      label: "键盘漫游与窄屏避让",
      content: "展开前检测视口边距避免托盘溢出；支持方向键、Home 与 End 漫游及 Escape 归还焦点，触屏点击直接选择且竖滑不误触。",
    },
  ],
};
