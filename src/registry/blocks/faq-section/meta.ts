import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "faq-section",
  section: "blocks",
  code: "B.54",
  name: "常见问题分节",
  summary: "按类别分组的问答，能搜索过滤，一次只展开一条；找不到答案时给出联系入口。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["accordion", "input"],
  specs: [
    { label: "类别与搜索", content: "类别胶囊和搜索同时生效，切类别不清空搜索词；结果数用隐藏的播报句告诉读屏。" },
    { label: "一次一条", content: "手风琴一次只开一条，默认展开第一条，`defaultOpenId` 传 null 全部收起。" },
    { label: "联系入口", content: "列表底部常驻「还有别的问题？」加链接；没有匹配时换成虚线框空状态，入口还在。" },
  ],
};
