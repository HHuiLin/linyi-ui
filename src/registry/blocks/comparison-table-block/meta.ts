import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "comparison-table-block",
  section: "blocks",
  code: "B.25",
  name: "方案能力对比区块",
  summary: "吸顶表头的分组能力对比表，差异格加底色，窄屏切换为单方案聚焦对比。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "吸顶分组表", content: "表头吸顶并可传入顶栏高度，能力按组分节，行列使用 scope 语义，读屏可逐格读出方案与能力。" },
    { label: "差异高亮", content: "与左侧相邻方案取值不同的格子加底色，“只看差异”开关隐藏各方案完全相同的行，均可受控。" },
    { label: "窄屏单方案", content: "按自身宽度切换为方案胶囊加逐行清单，每行标出相对上一档的变化，不出现横向滚动。" },
  ],
};
