import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "file-diff",
  section: "agents",
  code: "A.05",
  name: "文件差异对比",
  summary: "等宽行号与增删高亮，适配代码代理输出审阅。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "双栏等宽行号", content: "对齐展示旧行号、新行号与增删符号，长代码行支持平滑横向滚动。" },
    { label: "增删统计胶囊", content: "标题栏实时聚合新增与删除行数，支持一键折叠上下文或收起整个文件块。" },
    { label: "双主题适配", content: "使用语义状态令牌区分新增与删除行，在宣纸浅色与曜石深色下均清晰可读。" },
  ],
};
