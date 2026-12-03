import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "scroll-text-reveal",
  section: "motion",
  code: "M.37",
  name: "滚动逐词显色",
  summary: "长句随滚动从左到右逐字提亮，中文按字、英文按词拆分，常用于品牌主张或产品理念段落。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    { key: "dimOpacity", label: "未显色不透明度", type: "range", min: 0.05, max: 0.5, step: 0.05, defaultValue: 0.18 },
  ],
  specs: [
    {
      label: "滚动直驱",
      content: "useScroll 的进度经 useTransform 映射到每个字词的 opacity，滚动中不触发 React 重渲染。",
    },
    {
      label: "任意滚动容器",
      content: "container 传入滚动元素即可在卡片、抽屉里使用；offset 调整开始与结束显色的位置。",
    },
    {
      label: "读屏与减弱动效",
      content: "拆开的字词对读屏隐藏，另放一份完整原文；开启减弱动效时整段直接全亮。",
    },
  ],
};
