import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "status-icon",
  section: "motion",
  code: "M.81",
  name: "状态图标",
  summary: "单个圆形图标在空闲、同步、成功、警告与错误五态间按真实角速度惯性过渡。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    { key: "live", label: "状态播报", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "角速度惯性滑行",
      content: "同步中由当前真实转速平滑加速并伴随圆弧呼吸；结算为成功、警告或错误时按当前角速度二次缓出滑行停稳，避免切态跳帧。",
    },
    {
      label: "闭合填盘与描边符号",
      content: "圆弧收拢闭合后语义色实心圆盘弹入，反色对勾、感叹号或叉号沿描边路径画出；快速连续切态通过会话计数即时中止旧动画。",
    },
    {
      label: "语义色彩与读屏适配",
      content: "五态配色全部读取主题语义变量，支持装饰模式隐藏读屏或开启礼貌播报作为独立状态提示，减弱动效时仅做短淡入切换。",
    },
  ],
};
