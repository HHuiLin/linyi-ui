import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "stats-section",
  section: "blocks",
  code: "B.55",
  name: "数据统计分节",
  summary: "三到四张指标卡，进入视口时数字滚到位，每张带一句说明和一条小走势线，底部写数据截至日期。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["number-ticker"],
  specs: [
    { label: "进入视口再滚", content: "数字在进入视口前停在 0，进入后用 number-ticker 滚到位，只滚一次；减弱动效时直接显示最终值。" },
    { label: "读屏拿最终值", content: "指标用 dl 输出，每个数字另有一段读屏文字写最终值，不受滚动过程影响。" },
    { label: "手画走势线", content: "走势线是区块里画的 SVG 折线，按最小最大值归一，带名字「标签走势」；点数少于 2 个不画。" },
  ],
};
