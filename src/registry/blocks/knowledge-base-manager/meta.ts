import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "knowledge-base-manager",
  section: "blocks",
  code: "B.37",
  name: "知识库与切片管理",
  summary: "文档队列、索引状态、切片预览，以及按相似度召回的调试条。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "ai",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: [],
  specs: [
    { label: "文档队列", content: "添加文件只回调，不在组件内上传。状态分为排队、索引中、可检索和失败。" },
    { label: "索引进度", content: "进度条固定宽度，只用 scaleX 改变填充，避免改宽度引起重排。" },
    { label: "召回调试", content: "顶部查询提交后回调原文，结果由外部传入，列出文档名、分数和切片。" },
  ],
};
