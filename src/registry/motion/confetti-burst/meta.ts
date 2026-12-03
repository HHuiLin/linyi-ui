import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "confetti-burst",
  section: "motion",
  code: "M.85",
  name: "礼花绽放",
  summary: "支持命令式调用与包裹触发的全屏礼花画布，按需挂载并在纸片落尽后自动卸载。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "count",
      label: "纸片数量",
      type: "range",
      min: 30,
      max: 140,
      step: 10,
      defaultValue: 80,
      unit: "片",
    },
    {
      key: "spread",
      label: "扇形张角",
      type: "range",
      min: 35,
      max: 140,
      step: 5,
      defaultValue: 70,
      unit: "°",
    },
  ],
  specs: [
    {
      label: "单例按需画布",
      content: "命令式函数与声明式触发件共用同一全屏画布，首次发射时挂载、最后一片淡出后自动卸载并兑现 Promise，连续连点共享画布互不打断。",
    },
    {
      label: "阻尼飘落与性能上限",
      content: "纸片在 70ms 内错峰生成，初段炸开后受空气阻力减速并按重力摇摆翻滚飘落；内设最大并发纸片数、2x 像素比封顶与切屏暂停。",
    },
    {
      label: "主题色板与减弱回退",
      content: "默认色板实时读取根元素的强调色与图表色变量，自动贴合深浅预设；检测到减弱动效时跳过绘制、不挂载画布并直接返回完成态。",
    },
  ],
};
