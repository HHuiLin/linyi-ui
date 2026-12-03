import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "mute-toggle",
  section: "motion",
  code: "M.79",
  name: "静音开关",
  summary: "静音时声波由外向内收回并划下断口斜杠，恢复时声波弹出并荡出余波。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "外观",
      type: "select",
      options: [
        { value: "outline", label: "描边" },
        { value: "ghost", label: "幽灵" },
      ],
      defaultValue: "outline",
    },
    {
      key: "slashTone",
      label: "斜杠配色",
      type: "select",
      options: [
        { value: "muted", label: "中性" },
        { value: "accent", label: "朱砂" },
        { value: "danger", label: "警示" },
      ],
      defaultValue: "accent",
    },
  ],
  specs: [
    {
      label: "声波折叠与余波",
      content: "静音时外声波先于内声波向喇叭口缩回，扬声器轻震后坐；取消静音时斜杠退回、喇叭鼓动，声波由内向外弹开并荡出一道外扩余波。",
    },
    {
      label: "遮罩断口斜杠",
      content: "使用独立生成的 SVG 遮罩在喇叭轮廓上切出清爽缝隙，多实例同屏渲染互不串罩，可选中性、朱砂或警示色提醒静音状态。",
    },
    {
      label: "防误触与无障碍",
      content: "接入触屏点按守卫与稳定按钮名称，状态通过 aria-pressed 与礼貌播报区传达，减弱动效时直接切换显隐。",
    },
  ],
};
