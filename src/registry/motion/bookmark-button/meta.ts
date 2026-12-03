import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bookmark-button",
  section: "motion",
  code: "M.72",
  name: "收藏按钮",
  summary: "丝带从上方落入书签框并画出反色对勾，取消时先收勾再抽走。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    { key: "showLabel", label: "显示文字", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "丝带落入",
      content: "收藏时实心书签丝带从裁剪视口上方弹入外框，落稳后描出反色对勾；取消收藏先收起对勾，再向上抽出视口。",
    },
    {
      label: "名称稳定",
      content: "按钮可读名称固定为收藏或带条目名的收藏短语，由 aria-pressed 传达切换结果，文字槽只作视觉呈现并用礼貌播报区确认。",
    },
    {
      label: "减弱动效",
      content: "系统要求减少动态效果时，取消丝带坠落与抽出位移，改为短促淡入淡出与原地文字切换。",
    },
  ],
};
