import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "message-status",
  section: "motion",
  code: "M.82",
  name: "消息送达状态",
  summary: "行尾回执微件以进度环、实心单勾、叠层双徽与错峰着色交代消息送达阶段。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    { key: "showLabel", label: "显示文字", type: "toggle", defaultValue: true },
    {
      key: "readTone",
      label: "已读配色",
      type: "select",
      options: [
        { value: "accent", label: "朱砂" },
        { value: "info", label: "青蓝" },
      ],
      defaultValue: "accent",
    },
  ],
  specs: [
    {
      label: "四态叠层回执",
      content: "发送中进度环渐进至 85% 保持传输感；已发送闭环并弹出实心圆勾；已送达前徽右让、后徽展开成半叠双徽；已读按先后顺序着色轻弹。",
    },
    {
      label: "气泡底色光晕",
      content: "前徽外圈描边默认跟随表面色并支持传入自定义气泡底色，嵌入浅色、深色或强调色消息气泡中叠放依然轮廓分明。",
    },
    {
      label: "轻量读屏语义",
      content: "带文字时隐藏图形层避免重复朗读，纯图标模式下通过 role=img 与中文标签清晰传达回执阶段，减弱动效时直接切换。",
    },
  ],
};
