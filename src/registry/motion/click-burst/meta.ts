import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "click-burst",
  section: "motion",
  code: "M.86",
  name: "点击爆点",
  summary: "包裹任意可点击控件，在点击落点或中心溅出一簇星点，播完自动清理节点。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "origin",
      label: "起爆位置",
      type: "select",
      options: [
        { value: "pointer", label: "跟随落点" },
        { value: "center", label: "始终居中" },
      ],
      defaultValue: "pointer",
    },
    {
      key: "radius",
      label: "扩散半径",
      type: "range",
      min: 20,
      max: 56,
      step: 2,
      defaultValue: 34,
      unit: "px",
    },
  ],
  specs: [
    {
      label: "无侵入星点反馈",
      content: "行内相对包裹任意按钮、复选框或图标，不改动子元素语义也不增加焦点站位；每次触发溅出四角星与圆点混合粒子，约 760ms 后自动移除。",
    },
    {
      label: "指针与键盘双起爆",
      content: "指针点击默认从实际落点起爆，键盘回车或空格触发自动取包裹层几何中心；支持 enabled 条件开关与 ref 手动补放。",
    },
    {
      label: "并发上限与防误触",
      content: "同时保留最多 6 组并发爆点并在卸载时清理定时器；接入触屏点按守卫确保滑屏路过不误放，减弱动效时彻底静默。",
    },
  ],
};
