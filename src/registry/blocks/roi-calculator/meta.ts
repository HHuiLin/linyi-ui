import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "roi-calculator",
  section: "blocks",
  code: "B.12",
  name: "研发成本计算器",
  summary: "交互式项目工时与研发成本对比估算器，支持场景预设与水平条动画对比。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "三类场景预设",
      content: "内置官网、后台与 AI 应用预设，切换时同步更新开发工时与小时费率滑块。",
    },
    {
      label: "动态对比条",
      content: "通过弹簧动画实时呈现自研、二次改造与买断方案之间的成本差异。",
    },
    {
      label: "量化差额指标",
      content: "右侧暖曜石面板自动计算费用差额与对应工作日参考。",
    },
  ],
};
