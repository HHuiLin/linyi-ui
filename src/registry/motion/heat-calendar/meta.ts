import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "heat-calendar",
  section: "motion",
  code: "M.90",
  name: "热力日历",
  summary: "按天看活跃度的热力日历，格子沿对角线波浪出现，两次点击选出区间并给合计，图例可按强度筛选。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "colorIndex",
      label: "主色",
      type: "select",
      options: [
        { value: "2", label: "松绿" },
        { value: "1", label: "朱砂" },
        { value: "3", label: "靛青" },
        { value: "4", label: "赭黄" },
      ],
      defaultValue: "2",
    },
  ],
  specs: [
    {
      label: "直接收记录",
      content: "传入「日期 → 次数」的列表即可，组件自己按周排好，周一在最上；不传结束日时取记录里最晚的一天，服务端和客户端结果一致。",
    },
    {
      label: "波浪入场与悬停涟漪",
      content: "进入视口时格子沿对角线依次弹出；精确指针悬停时该格上浮放大，四邻跟一圈小涟漪。五档深浅由图表色和凹槽底色混出，零裸色值。",
    },
    {
      label: "网格键盘",
      content: "整张日历是一个网格，只占一个 Tab 停靠点；方向键逐格移动，回车选端点，Escape 清除，区间合计由读屏播报。",
    },
  ],
};
