import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "oriental-exhibition-hero",
  section: "blocks",
  code: "B.39",
  name: "山水卷轴整屏开场",
  summary: "卷轴展开标题、云岚景深、竖排题跋，以及两个操作按钮。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "oriental",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["scroll-roller", "song-mist-hero", "vertical-colophon"],
  specs: [
    { label: "卷轴标题", content: "标题写在卷轴画心里，进入视口时从中缝展开，也可以受控开关。" },
    { label: "云岚景深", content: "复用山水云岚的三层墨色，指针移动只驱动位移，不逐帧重渲染。" },
    { label: "竖排题跋", content: "题跋在宽时竖排、窄时横排，印章颜色走可覆盖的器物变量。" },
  ],
};
