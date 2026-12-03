import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "candlestick-chart",
  section: "motion",
  code: "M.95",
  name: "K 线图",
  summary: "带成交量和最新价虚线的 K 线图，最新一根实时变化时实体和影线弹到新值；十字线按 id 锚定，新数据进来不跳。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "trend",
      label: "涨跌配色",
      type: "select",
      options: [
        { value: "red-up", label: "红涨绿跌" },
        { value: "green-up", label: "绿涨红跌" },
      ],
      defaultValue: "red-up",
    },
  ],
  specs: [
    {
      label: "实时改写与追加",
      content: "改写最后一根时实体、影线和量柱弹到新值，最新价虚线和右侧价签跟着走；追加新一根时它从中线展开，旧的整体左移。",
    },
    {
      label: "按 id 锚定十字线",
      content: "十字线记的是 K 线 id，不是位置；数据推进时仍停在同一根上。顶部读数条显示开高低收、涨跌幅和成交量，没有十字线时显示最新一根。",
    },
    {
      label: "滑块读数",
      content: "绘图区是一个滑块，左右键逐根、Home 和 End 到两端、Escape 收起；读屏读出日期和开高低收。演示标的和价格全部虚构。",
    },
  ],
};
