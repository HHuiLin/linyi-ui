import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "word-rotate",
  section: "motion",
  code: "M.36",
  name: "词组轮换",
  summary: "标题里的一个词按间隔上下替换，宽度按最长的词预留，切换时整行不跳动。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    { key: "interval", label: "停留时长", type: "range", min: 1200, max: 5000, step: 200, unit: "ms", defaultValue: 2400 },
  ],
  specs: [
    {
      label: "零布局偏移",
      content: "全部词叠在同一格里撑出最大宽度，可见的那个只动 y 与 opacity，进入用 EASE_OUT，离开用 EASE_EXIT。",
    },
    {
      label: "按需计时",
      content: "离开视口、paused 为真或开启减弱动效时停止计时；index 可受控，配合 onIndexChange 与外部联动。",
    },
    {
      label: "读屏",
      content: "动画部分对读屏隐藏，另放一份用顿号连起来的全部词，可用 srText 改写。",
    },
  ],
};
