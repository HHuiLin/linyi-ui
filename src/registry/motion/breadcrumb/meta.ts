import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "breadcrumb",
  section: "motion",
  code: "M.17",
  name: "路径面包屑",
  summary: "紧凑层级导航，当前节点以高对比加粗区分。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "语义结构",
      content: "使用标准 nav[aria-label] 与有序列表 ol，当前末端节点自动标注 aria-current=page。",
    },
    {
      label: "对比层级",
      content: "上级路径以柔和次级字色呈现并支持回退点击，当前节点以高对比加粗突出。",
    },
    {
      label: "分隔定制",
      content: "默认提供细线条右箭头分隔符，支持通过 separator 传入斜杠或自定义节点。",
    },
  ],
};
