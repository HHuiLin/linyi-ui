import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "marquee",
  section: "motion",
  code: "M.38",
  name: "无缝跑马灯",
  summary: "横向或纵向循环滚动的内容带，用于客户标识墙、用户评价和公告，悬停时暂停。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [
    {
      key: "direction",
      label: "方向",
      type: "select",
      options: [
        { value: "horizontal", label: "横向" },
        { value: "vertical", label: "纵向" },
      ],
      defaultValue: "horizontal",
    },
    { key: "reverse", label: "反向", type: "toggle", defaultValue: false },
    { key: "pauseOnHover", label: "悬停暂停", type: "toggle", defaultValue: true },
    { key: "speed", label: "速度", type: "range", min: 10, max: 120, step: 10, unit: "px/s", defaultValue: 40 },
  ],
  specs: [
    {
      label: "纯 CSS 循环",
      content: "内容复制多组，每组用 translate3d 平移自身尺寸加间距；时长按内容尺寸和 speed 换算，只在尺寸变化时更新。",
    },
    {
      label: "边缘渐隐",
      content: "两端用 mask-image 渐隐，背景无论是纸色还是墨色都能自然过渡，fade 可以关闭。",
    },
    {
      label: "暂停与读屏",
      content: "悬停或内部元素获得焦点时暂停，开启减弱动效时停住；复制出的几组对读屏隐藏，只读一遍。",
    },
  ],
};
