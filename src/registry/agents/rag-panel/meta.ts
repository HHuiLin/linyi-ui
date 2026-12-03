import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "rag-panel",
  section: "agents",
  code: "A.16",
  name: "知识库检索面板",
  summary: "面向 RAG 场景的文档片段命中面板，支持关键词筛选、分类标签与相似度进度条。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "实时检索与过滤", content: "结合顶部输入框与分类胶囊，即时筛选知识库召回片段。" },
    { label: "相似度可视化", content: "以等宽百分比数值和底部细进度条直观呈现文档匹配度。" },
    { label: "来源文件路径", content: "每条召回卡片标注原始文件路径，便于衔接点击跳转或溯源。" },
  ],
};
