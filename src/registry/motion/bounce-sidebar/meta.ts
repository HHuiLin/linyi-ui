import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bounce-sidebar",
  section: "motion",
  code: "M.67",
  name: "弹跳导航",
  summary: "一列分区导航，当前项前的小圆点沿侧向鼓出的弧线跳到新位置，落地轻弹；窄屏可改横排。",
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
    {
      key: "tone",
      label: "圆点颜色",
      type: "select",
      options: [
        { value: "accent", label: "主色" },
        { value: "seal", label: "朱砂" },
      ],
      defaultValue: "accent",
    },
  ],
  specs: [
    {
      label: "弧线跳跃",
      content: "圆点的位置是运动值，沿一条朝远离文字一侧鼓出的二次曲线移动。进度用欠阻尼弹簧，越过终点的那一点就是落地的轻弹；跳得越远弹簧越软。",
    },
    {
      label: "链接与按钮",
      content: "有地址的项渲染成链接，可经 renderLink 接 next/link，否则是按钮；当前项 aria-current。方向键、Home、End 在项目之间移动焦点，回车才切换。",
    },
    {
      label: "减弱动效与尺寸变化",
      content: "减弱动效时圆点直接移到新位置。列表尺寸变化时直接对齐当前项，不播动画。",
    },
  ],
};
