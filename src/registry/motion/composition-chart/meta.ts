import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "composition-chart",
  section: "motion",
  code: "M.93",
  name: "构成占比图",
  summary: "每期归一到百分之百的构成图，柱形和面积两种视图，拖动或方向键换期，读数按占比排序并同时给出原值。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "view",
      label: "视图",
      type: "select",
      options: [
        { value: "bar", label: "柱形" },
        { value: "area", label: "面积" },
      ],
      defaultValue: "bar",
    },
  ],
  specs: [
    {
      label: "逐期归一",
      content: "每期各部分按合计换算成百分比堆叠，缺失值按零算，合计为零的期画成虚线缺口；柱段首次出现时依次从底部长起。",
    },
    {
      label: "排序读数",
      content: "右侧读数按当期占比从大到小排列，换期后排序变化的行平滑换位；每行给出原值和占比，点击钉住、悬停高亮对应部分。",
    },
    {
      label: "滑块式换期",
      content: "绘图区是一个滑块，左右键换期，当前期的底框滑过去；触屏横向拖动换期，竖滑交给页面。",
    },
  ],
};
