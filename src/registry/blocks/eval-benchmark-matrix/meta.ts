import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "eval-benchmark-matrix",
  section: "blocks",
  code: "B.36",
  name: "多模型评测对比矩阵",
  summary: "同一提示词下并排对比多模型输出，含首字延迟、吞吐、成本和人工评分。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "ai",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: [],
  specs: [
    { label: "并排输出", content: "每个模型一列，窄屏在区块内横向滚动，不把页面撑宽。" },
    { label: "三项指标", content: "首字延迟、每秒字数和单次成本用等宽数字对齐。" },
    { label: "人工评分", content: "每列 1 到 5 分，可受控；点击只回调，不自行改受控分数。" },
  ],
};
