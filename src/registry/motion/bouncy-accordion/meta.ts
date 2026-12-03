import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bouncy-accordion",
  section: "motion",
  code: "M.53",
  name: "弹性折叠",
  summary: "一次只展开一行，外框先张开，说明随后出现。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "collapsible", label: "可收起", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "外形先变",
      content: "展开时外框高度和圆角先动，说明文字晚一拍再出现。收起时相邻行一起回到同一条曲线。",
    },
    {
      label: "一次一行",
      content: "打开新的一行会关上原来的。collapsible 为假时，当前行再点一次仍保持展开。",
    },
    {
      label: "键盘与减弱动效",
      content: "方向键在各行之间移动焦点。减弱动效时高度、圆角和箭头都直接到位，文字不再延迟。",
    },
  ],
};
