import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "citations",
  section: "agents",
  code: "A.11",
  name: "引用来源条",
  summary: "可点击展开网页与文档来源的编号胶囊。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "编号胶囊联动", content: "点击或键盘切换编号胶囊，激活底衬通过弹簧平滑滑动并展开来源卡片。" },
    { label: "结构化来源卡片", content: "展示标题、路径或域名、原文摘录与相关度标签，支持随时关闭收起。" },
    { label: "零 ID 冲突", content: "使用 React useId 隔离动画布局标识，同一页面多实例互不干扰。" },
  ],
};
