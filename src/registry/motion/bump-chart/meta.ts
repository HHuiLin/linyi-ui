import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bump-chart",
  section: "motion",
  code: "M.92",
  name: "排名变化图",
  summary: "曲线连起各期名次的排名图，悬停孤立一条、点击钉住，逐期读出名次和升降，换榜单时线和名次圆点一起移过去。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  specs: [
    {
      label: "同一组坐标移动",
      content: "曲线、名次圆点和两端名称跟着同一组坐标走，换数据时一起移到新名次；首次出现时各条线依次画出，圆点随后弹出。",
    },
    {
      label: "孤立与钉住",
      content: "悬停一条线或图例时其余淡下去；点击圆点、线或图例钉住，再点取消，Escape 清除。缺失名次断线，不插值。",
    },
    {
      label: "升降读数",
      content: "方向键逐期移动，读屏按名次读出每个对象和比上一期上升或下降几名，画面上在圆点旁标出升降箭头。",
    },
  ],
};
