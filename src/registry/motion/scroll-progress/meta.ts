import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "scroll-progress",
  section: "motion",
  code: "M.39",
  name: "阅读进度条",
  summary: "贴在页面或容器顶部的细进度条，跟随滚动伸长，可只统计某篇正文的阅读进度。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "tone",
      label: "颜色",
      type: "select",
      options: [
        { value: "accent", label: "强调色" },
        { value: "ink", label: "墨色" },
        { value: "gradient", label: "渐变" },
      ],
      defaultValue: "accent",
    },
    {
      key: "thickness",
      label: "粗细",
      type: "select",
      options: [
        { value: "thin", label: "2px" },
        { value: "regular", label: "3px" },
        { value: "bold", label: "4px" },
      ],
      defaultValue: "regular",
    },
    { key: "instant", label: "关闭弹簧", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "scaleX 直驱",
      content: "滚动进度经 SPRING_PROGRESS 平滑后写入 scaleX，origin-left，不改宽度、不重渲染。",
    },
    {
      label: "页面或容器",
      content: "container 指定滚动元素，target 只统计某个元素的阅读进度；position 支持 fixed、sticky 与 absolute。",
    },
    {
      label: "减弱动效",
      content: "开启减弱动效或设 instant 时去掉弹簧，进度与滚动严格同步。",
    },
  ],
};
