import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sound-pad",
  section: "motion",
  code: "M.25",
  name: "拟物音效按键台",
  summary: "零外部音频文件的 Web Audio 物理合成音垫，含风铃、水泡、木磬与机械键四类实时音色。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "pitch",
      label: "音高倍率",
      type: "range",
      min: 0.75,
      max: 1.35,
      step: 0.05,
      unit: "x",
      defaultValue: 1,
    },
  ],
  specs: [
    {
      label: "零资产物理合成",
      content: "基于 Web Audio API 谐波与滤波噪声实时合成风铃、水泡、木磬、机械键，无需加载任何音频文件。",
    },
    {
      label: "弹簧与声波反馈",
      content: "使用 SPRING_KEYCAP 低质量弹簧按压并同步扩散单层声波环，点击延迟低于 10ms。",
    },
    {
      label: "无障碍与静音联动",
      content: "支持键盘 Enter/Space 触发，并自动遵循全局静音开关状态。",
    },
  ],
};
