import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "analytics-dashboard-block",
  section: "blocks",
  code: "B.29",
  name: "多图联动分析看板",
  summary: "切换时间区间后，4 个指标卡、面积图、柱状图、漏斗图与明细表一起更新。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["area-chart", "bar-chart", "funnel-chart", "data-table"],
  params: [
    {
      key: "loading",
      label: "加载态",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    { label: "区间联动", content: "区间用单选组切换，方向键可在选项间移动；data 按区间存放，也可直接传 snapshot 由接口返回后再更新。" },
    { label: "环比指标", content: "指标卡按 previous 计算环比，lowerIsBetter 的指标下降时显示为正向颜色，数字用等宽字体。" },
    { label: "加载与表格", content: "loading 时保留旧数据并压暗，明细表显示骨架；明细表复用 data-table，窄屏横向滚动且可键盘聚焦。" },
  ],
};
