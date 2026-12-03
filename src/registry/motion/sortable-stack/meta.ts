import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sortable-stack",
  section: "motion",
  code: "M.51",
  name: "可排序列表",
  summary: "按住左侧手柄拖动，或用方向键调整先后，松开后各行弹簧归位。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  specs: [
    {
      label: "拖动手柄",
      content: "只有手柄能拖。行身可以放链接和按钮。拖动中的位移由运动库直接绘制。",
    },
    {
      label: "键盘排序",
      content: "手柄聚焦后，上下方向键移动一行，Home 与 End 移到两端。每次移动都会播报新位置。",
    },
    {
      label: "撤销与减弱动效",
      content: "撤销回到上一次顺序。减弱动效时行直接换位，不再抬起或弹簧过冲。",
    },
  ],
};
