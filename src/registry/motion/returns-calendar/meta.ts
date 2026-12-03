import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "returns-calendar",
  section: "motion",
  code: "M.91",
  name: "月度收益日历",
  summary: "年份行 × 月份列的收益热力表，最后一列是全年复利；先后点两个月按复利求区间收益，点年份选整年并重播这一行。",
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
      label: "复利区间",
      content: "先后点两个月即按复利连乘求区间收益，可以跨年；点年份标签选中整年，并让这一行重新波浪出现一次。",
    },
    {
      label: "发散色五档",
      content: "按涨跌幅度在两种图表色之间分五档混色，零附近用凹槽底色；默认红涨绿跌，一个属性切成绿涨红跌。读屏读「上涨」「下跌」，不靠颜色区分。",
    },
    {
      label: "随容器收缩",
      content: "宽度跟着容器走，窄时月份表头缩成数字、格子里只留颜色，读数移到顶部信息行，不出现横向滚动。",
    },
  ],
};
