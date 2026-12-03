import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "uptime-bar",
  section: "motion",
  code: "M.94",
  name: "可用率条",
  summary: "状态页用的每日可用率条，竖条依次升起，悬停或方向键看当天状态和说明；某天状态变化只换颜色，不重播入场。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [{ key: "showCounts", label: "图例计数", type: "toggle", defaultValue: false }],
  specs: [
    {
      label: "语义状态色",
      content: "正常、降级、故障、维护分别读本库成功、警告、危险、信息色，无数据读凹槽底色；状态表可以扩展，每种状态声明是否计入可用。",
    },
    {
      label: "按宽度取最近",
      content: "竖条最窄 6 像素，容器放不下时只显示最近的若干天，不出现横向滚动；可用率按显示的天数自动算，也可以传入覆盖。",
    },
    {
      label: "滑块读数",
      content: "整条是一个滑块，命中区不低于 44 像素；左右键、Home、End 换天，读屏读出日期、状态和说明。触屏横向拖动连续换格，竖滑交给页面。",
    },
  ],
};
