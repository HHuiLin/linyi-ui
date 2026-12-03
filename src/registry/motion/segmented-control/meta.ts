import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "segmented-control",
  section: "motion",
  code: "M.07",
  name: "液态分段滑块",
  summary: "内嵌槽轨道配液态玻璃激活态，支持方向键切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    { key: "pillRadius", label: "圆角", type: "range", min: 6, max: 32, step: 2, unit: "px", defaultValue: 32 },
    { key: "showDot", label: "状态点", type: "toggle", defaultValue: true },
  ],
  specs: [
    { label: "零跳动槽位", content: "状态点占用固定宽度槽位，切换选项时文字重心完全静止，无水平抖动。" },
    { label: "同心圆角", content: "外轨道圆角随滑块圆角自动增加 4px 差值，保持 12px/16px 到全胶囊的视觉同心。" },
    { label: "键盘漫游", content: "基于 tablist / tab 语义，支持左右方向键与 Home / End 同步切换焦点与激活态。" },
  ],
};
