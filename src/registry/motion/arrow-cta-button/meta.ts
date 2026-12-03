import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "arrow-cta-button",
  section: "motion",
  code: "M.65",
  name: "箭头引导按钮",
  summary: "落地页主按钮：悬停或聚焦时左端小块伸成一串由浓到淡的点阵箭头，文字让位，可渲染成链接。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "lg", label: "大" },
        { value: "md", label: "中" },
      ],
      defaultValue: "lg",
    },
    {
      key: "tone",
      label: "小块颜色",
      type: "select",
      options: [
        { value: "ink", label: "墨色" },
        { value: "seal", label: "朱砂" },
      ],
      defaultValue: "ink",
    },
  ],
  specs: [
    {
      label: "纯样式驱动",
      content: "伸长用裁切过渡，五个箭头用各自的延迟依次出现、收回时一起消失。不经过 React 状态，服务端直接输出，渲染成链接也一样。",
    },
    {
      label: "悬停与聚焦",
      content: "只在能悬停的设备上响应悬停，触屏不会卡在激活态；键盘聚焦和悬停效果相同。箭头对读屏隐藏，读屏名称就是按钮文字。",
    },
    {
      label: "减弱动效",
      content: "小块直接伸到位，箭头只换透明度，不位移、不错峰，按下不缩放。",
    },
  ],
};
