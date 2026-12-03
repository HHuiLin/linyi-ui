import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bento-metrics",
  section: "blocks",
  code: "B.03",
  name: "Bento 指标大屏",
  summary: "1px 发丝分隔与等宽数字关键指标网格。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "周期切换",
      content: "内置 7天 / 30天 / 90天 时间维度，切换时所有等宽指标与柱状图平滑更新。",
    },
    {
      label: "发丝网格架构",
      content: "遵循 1px 细描边与同心圆角层级，将核心数字、涨跌幅与状态标签清晰分层。",
    },
    {
      label: "交互柱状读数",
      content: "活跃趋势卡片支持鼠标悬停与键盘聚焦读取单日调用量，即时联动顶部数值显示。",
    },
  ],
};
