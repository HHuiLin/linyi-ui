import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "cylinder-carousel",
  section: "motion",
  code: "M.60",
  name: "圆柱轮播",
  summary: "卡片按等角贴在圆柱面上，拖着转，松手按速度多转几张再停到最近一张。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "side",
      label: "视角",
      type: "select",
      options: [
        { value: "outside", label: "圆柱外侧" },
        { value: "inside", label: "圆柱内壁" },
      ],
      defaultValue: "outside",
    },
    { key: "autoPlay", label: "自动旋转", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "真三维排布",
      content: "用 CSS 透视和 rotateY 把卡片排在圆柱上，半径按卡片宽和张数算出。拖动只改旋转运动值，跨过一张才更新当前项。",
    },
    {
      label: "滚轮与自动旋转",
      content: "滚轮只接管横向滚动，纵向留给页面。自动旋转在离开视口、悬停、聚焦时暂停，交互后停几秒再恢复，并有暂停按钮。",
    },
    {
      label: "键盘与播报",
      content: "左右方向键转一张，Home 与 End 到首尾，手动切换时播报第几张。减弱动效时不自动旋转，切换直接到位。",
    },
  ],
};
