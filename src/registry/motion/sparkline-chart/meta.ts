import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sparkline-chart",
  section: "motion",
  code: "M.27",
  name: "交互走势微图表",
  summary: "零图表库依赖的 SVG 弹簧走势图，支持指针磁吸十字准星、周期切换与离散刻度音效。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "period",
      label: "默认周期",
      type: "select",
      options: [
        { value: "7d", label: "7 天" },
        { value: "30d", label: "30 天" },
        { value: "90d", label: "90 天" },
      ],
      defaultValue: "30d",
    },
  ],
  specs: [
    {
      label: "零第三方图表依赖",
      content: "使用纯 SVG 平滑曲线路径与线性渐变面积，包体轻量且天然适配浅深双主题变量。",
    },
    {
      label: "磁吸弹簧十字准星",
      content: "通过 useMotionValue + SPRING_PROGRESS 平滑跟随指针对应数据点，仅在跨越离散点位时触发轻触刻度音。",
    },
    {
      label: "周期切换动效",
      content: "7D / 30D / 90D 切换时曲线平滑重绘，顶部指标与涨跌幅采用等宽数字防止跳动。",
    },
  ],
};
