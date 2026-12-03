import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "line-chart",
  section: "motion",
  code: "M.87",
  name: "折线图",
  summary: "多条指标对比的折线图，直线、平滑、阶梯三种走线，空值断线，悬停或方向键读数，换数据时整条线形变过去。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion", "class-variance-authority"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "curve",
      label: "走线",
      type: "select",
      options: [
        { value: "smooth", label: "平滑" },
        { value: "linear", label: "直线" },
        { value: "step", label: "阶梯" },
      ],
      defaultValue: "smooth",
    },
    { key: "area", label: "面积填充", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "画线入场与换批形变",
      content: "进入视口时折线从左往右画出；数据换批时每个点从旧位置走到新位置，纵轴刻度一起重算。平滑走线用单调插值，不会冲出数据范围。",
    },
    {
      label: "单个停靠点读数",
      content: "绘图区是一个滑块，左右键逐个类目、Home 和 End 到两端、Escape 收起；读屏读出该类目各系列的值，另有视觉隐藏的数据表。",
    },
    {
      label: "触屏与图例",
      content: "触屏横向起手才追踪读数，竖着滑过交给页面滚动。图例按钮切换显隐后纵轴按剩下的线重新缩放，悬停图例时其余线变淡。",
    },
  ],
};
