import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "refresh-button",
  section: "motion",
  code: "M.77",
  name: "刷新按钮",
  summary: "箭头先逆向蓄力再加速旋转，结束时惯性滑行转正并交接对勾与已更新提示。",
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
      label: "蓄力与滑行",
      content: "角度由独立运动值驱动：点击先逆时针回拉蓄力再加速起转，旋转中箭尖藏起、圆弧呼吸；结束时计算下一个整圈目标角惯性减速停正。",
    },
    {
      label: "异步与受控",
      content: "回调返回 Promise 时保持旋转直至完成，并保底可读时长；同时支持外部受控加载态，供轮询或列表同步共用同一套转正动画。",
    },
    {
      label: "纯图标与回退",
      content: "支持关闭文字槽转为紧凑圆形按钮并保留读屏播报；减弱动效时跳过回拉、旋转与滑行，直接切换刷新中与已更新。",
    },
  ],
};
