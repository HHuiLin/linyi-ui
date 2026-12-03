import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "wave-reveal",
  section: "motion",
  code: "M.62",
  name: "波纹换屏",
  summary: "下一屏从点击处以起伏的圆形扩散盖上来，适合邀请已发出、提交成功这类确认转场。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    { key: "duration", label: "时长（毫秒）", type: "range", min: 400, max: 1600, step: 50, defaultValue: 900 },
    { key: "amplitude", label: "波形起伏", type: "range", min: 0, max: 24, step: 1, defaultValue: 10 },
  ],
  specs: [
    {
      label: "逐帧写路径",
      content: "边缘是两组正弦叠成的起伏圆，每帧由进度运动值算出，直接写到裁切和描边上，不经过 React 状态，也不挂 SVG 滤镜。",
    },
    {
      label: "从操作处扩散",
      content: "起点先取传入元素的中心，其次是最近一次点击，都没有就从下边缘中点开始。半路反向时从当前进度掉头，完成回调带上最终方向。",
    },
    {
      label: "焦点与减弱动效",
      content: "不在显示中的一层设为 inert 并对读屏隐藏，焦点在旧屏时移到新屏第一个可聚焦元素，完成后可播报一句。减弱动效时改为 200 毫秒淡入。",
    },
  ],
};
