import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "volume-profile",
  section: "motion",
  code: "M.98",
  name: "成交量分布",
  summary: "按价位区间画量条的成交量分布，标出最大成交价位和价值区间；悬停、长按竖拖或上下键逐档读数，换数据时量条弹到新长度。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "valueArea",
      label: "价值区间比例",
      type: "range",
      min: 0.5,
      max: 0.9,
      step: 0.05,
      defaultValue: 0.7,
    },
  ],
  specs: [
    {
      label: "价值区间算法",
      content: "从最大成交价位出发，每次往量更大的一侧扩一档，直到覆盖指定比例的成交量；区间外的量条降低透明度，区间框上下沿弹到新位置。",
    },
    {
      label: "只缩放的量条",
      content: "量条用 scaleX 从左侧长出，按档错开；最大成交价位读朱砂强调色，其余读靛青，零裸色值。顶部三格给出最大成交价位和区间上下沿。",
    },
    {
      label: "竖向读数不抢滚动",
      content: "绘图区是竖向滑块，上下键逐档；触屏长按才开始竖向拖动，平时竖滑照常滚动页面。另有视觉隐藏表格标明每档在区间内外。",
    },
  ],
};
