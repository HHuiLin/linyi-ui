import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "prediction-market",
  section: "blocks",
  code: "B.50",
  name: "预测市场卡",
  summary: "一个预测问题的概率、价格走势和是否两个按钮，点下去下单区从卡里展开，预计收益随金额实时算。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "价格变动",
      content: "概率和按钮里的价格按位上卷，涨往上、跌往下；比例条用进度弹簧追，涨跌小标签换色。悬停或聚焦按钮时价格卷成「买入 是」。",
    },
    {
      label: "卡内下单",
      content: "点是或否后下单区从卡里展开，买卖切换的底块滑过去；买入按金额、卖出按份数，无效时金额框轻晃、确认按钮写出原因，成交后对勾画出并收起。",
    },
    {
      label: "走势读数",
      content: "走势可切换 1 天、1 周、全部，切换时路径形变；精确指针悬停读数，触屏横向按住拖动读数，键盘左右键逐点读并播报。",
    },
  ],
};
