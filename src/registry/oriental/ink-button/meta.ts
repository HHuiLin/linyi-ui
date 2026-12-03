import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ink-button",
  section: "oriental",
  code: "E.18",
  name: "墨键",
  summary: "以墨为底的按钮：浓墨与淡墨带边缘积墨，描边款悬停时一笔墨从左扫过，文字随之反白。",
  tier: "free",
  since: "2026-11-27",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [
    { key: "deposition", label: "边缘积墨", type: "toggle", defaultValue: true },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
      ],
      defaultValue: "md",
    },
  ],
  specs: [
    { label: "边缘积墨", content: "中心略透、边缘更深，模拟墨干后在边缘沉积；可关闭作平涂对照。" },
    { label: "墨迹擦过", content: "带毛边与飞白的笔触遮罩只做位移动画，键盘聚焦同样触发；减少动态效果时直接切换。" },
    { label: "双主题", content: "颜色全部取自墨分五色令牌，深色主题下自动反转为月白墨。" },
  ],
};
