import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "changelog-feed",
  section: "blocks",
  code: "B.18",
  name: "版本更新日志",
  summary: "按新增、优化与修复分类筛选的版本发布时间流区块，适配产品文档与发版页。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: [],
  specs: [
    { label: "类型标签筛选", content: "顶部胶囊按新增、优化、修复三类语义过滤版本条目。" },
    { label: "语义状态着色", content: "新增项采用朱砂强调色，优化项采用深松石绿，修复项采用中性灰阶。" },
    { label: "等宽版本日期", content: "版本号与发布日期使用 tabular-nums 排版，保持列表对齐。" },
  ],
};
