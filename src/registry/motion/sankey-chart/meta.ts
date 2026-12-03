import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sankey-chart",
  section: "motion",
  code: "M.88",
  name: "桑基流向图",
  summary: "节点按离源头的步数分列、流带粗细按流量的桑基图，悬停或聚焦一个节点高亮它的所有流入流出。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [{ key: "showValues", label: "显示数值", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "自动分列与剔除",
      content: "按最长路径给节点分列，同列按流量成比例堆叠；自环、闭环、零值和负值的流自动剔除，重复的流合并。",
    },
    {
      label: "高亮与读数",
      content: "悬停节点或流带时无关流带淡下去，读数列出最大的三条流入流出和占来源比例。细流带有 8 像素的透明命中区。",
    },
    {
      label: "游走焦点",
      content: "节点是按钮，只占一个 Tab 停靠点；上下键在列内移动，左右键跳到相邻列最近的节点，Escape 取消高亮。另有视觉隐藏的流向表。",
    },
  ],
};
