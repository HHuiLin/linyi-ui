import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "order-book",
  section: "motion",
  code: "M.96",
  name: "买卖盘",
  summary: "卖盘在上、买盘在下的盘口，累计深度条随推送伸缩，数量变化的档位闪一下；悬停一档汇总成交到这一档的数量和均价。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "trend",
      label: "买卖配色",
      type: "select",
      options: [
        { value: "red-up", label: "买红卖绿" },
        { value: "green-up", label: "买绿卖红" },
      ],
      defaultValue: "red-up",
    },
  ],
  specs: [
    {
      label: "深度条只缩放",
      content: "累计深度条按 scaleX 伸缩，不改布局；推送后数量变大闪买色、变小闪卖色，约 0.4 秒淡出。买卖力量对比条一起推到新比例。",
    },
    {
      label: "累计与均价",
      content: "悬停或聚焦一档时，从最优价到这一档整段高亮，底部给出累计数量和均价；中间行显示中间价、价差和价差比例。",
    },
    {
      label: "键盘游走",
      content: "全部档位只占一个 Tab 停靠点，上下键逐档移动，回车触发回调；汇总写进礼貌播报区。演示标的和数字全部虚构。",
    },
  ],
};
