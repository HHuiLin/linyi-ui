import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "preview-rail",
  section: "motion",
  code: "M.59",
  name: "刻度预览导航",
  summary: "一排细刻度做长页定位，指向哪一道它就伸长，旁边浮出一张卡写着标题和说明。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "orientation",
      label: "方向",
      type: "select",
      options: [
        { value: "vertical", label: "竖排" },
        { value: "horizontal", label: "横排" },
      ],
      defaultValue: "vertical",
    },
    { key: "highlightActive", label: "标出当前项", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "逐级变短",
      content: "被指向的刻度伸到全长，相邻两道依次变短。只有一张卡片，跟着刻度滑过去，内容替换时旧的先走。",
    },
    {
      label: "方向键与说明",
      content: "方向键在刻度间移动，Home 与 End 到首尾，只有一道刻度在 Tab 顺序里。卡片里的说明通过 aria-describedby 读给读屏。",
    },
    {
      label: "触屏与减弱动效",
      content: "触屏上第一次点只预览，再点同一项才跳转，点外面收起。减弱动效时刻度直接变长，卡片原地换内容。",
    },
  ],
};
