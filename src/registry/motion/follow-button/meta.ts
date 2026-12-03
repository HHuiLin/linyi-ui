import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "follow-button",
  section: "motion",
  code: "M.74",
  name: "关注按钮",
  summary: "按下后收圆转圈并画勾确认，再展开成已关注；指针移出重入才显示取消关注。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [],
  specs: [
    {
      label: "三拍节奏",
      content: "点击关注后胶囊收拢成正圆并旋转圆弧，确认拍依次描出两笔对勾，最后舒展为描边已关注；若回调返回 Promise 则等请求结束再推进。",
    },
    {
      label: "同拓扑路径",
      content: "加号、对勾与叉号共用两条线段直接形变，无闪烁硬切；首次关注完成后需指针移出再移入才会切换为取消关注。",
    },
    {
      label: "多端与键盘",
      content: "悬停取消仅在精确指针设备上生效，触屏点击已关注直接取消；键盘聚焦保持中性样式，按回车即可切换并播报结果。",
    },
  ],
};
