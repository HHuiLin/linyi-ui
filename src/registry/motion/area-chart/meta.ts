import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "area-chart",
  section: "motion",
  code: "M.31",
  name: "多系列面积图",
  summary: "基于 --chart-1..8 语义调色盘的多系列平滑面积图，内置发丝网格、弹簧追踪准星与自适应提示框。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "class-variance-authority"],
  registryDependencies: ["cn", "motion", "sound", "linyi-theme"],
  params: [
    {
      key: "smooth",
      label: "平滑曲线",
      type: "toggle",
      defaultValue: true,
    },
    {
      key: "showGrid",
      label: "发丝网格",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "弹簧追踪准星",
      content: "指针横向滑过图表时使用 Motion 弹簧平滑跟随最近采样点，不在每帧触发多余重排。",
    },
    {
      label: "双曲线与渐变填充",
      content: "支持平滑贝塞尔与折线两种形态，渐变填充直接绑定 --chart-* 令牌，主题切换零破色。",
    },
    {
      label: "图例交互隔离",
      content: "点击顶部图例可随时显隐任意指标系列，纵轴比例尺自动重新校准。",
    },
  ],
};
