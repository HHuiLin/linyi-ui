import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "fixtures-board",
  section: "blocks",
  code: "B.49",
  name: "淘汰赛对阵",
  summary: "按轮翻页的淘汰赛对阵图，后面的轮次在两场来源比赛中间对齐，悬停一支队伍就高亮它的晋级路线。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "按轮翻页",
      content: "宽屏同时看三轮、窄屏一轮；翻页时旧列让位、新列带虚化进来，留下的比赛卡弹到新的纵向位置，连线跟着重画，舞台高度平滑变化。",
    },
    {
      label: "晋级路线",
      content: "悬停或聚焦一支队伍，其他队伍变淡，它走过的连线加粗着色。未定的位置显示待定，未赛显示开赛时间，比分支持点球，季军赛放在下方。",
    },
    {
      label: "键盘、触屏与读屏",
      content: "舞台聚焦时左右键翻页，触屏横滑翻页、竖滑照常滚动。每场比赛的名称写全比分和晋级方，翻页后礼貌播报显示的轮次。",
    },
  ],
};
