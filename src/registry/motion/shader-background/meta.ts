import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "shader-background",
  section: "motion",
  code: "M.61",
  name: "墨韵流动背景",
  summary: "一段 WebGL 着色器画出墨在宣纸上晕开、缓缓流动的背景，颜色跟着主题走。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    { key: "speed", label: "流速", type: "range", min: 0, max: 1, step: 0.05, defaultValue: 0.35 },
    { key: "density", label: "墨量", type: "range", min: 0, max: 1, step: 0.05, defaultValue: 0.5 },
    { key: "accent", label: "朱砂点缀", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "自写着色器",
      content: "多层噪声做两次坐标扭曲，不依赖着色器库。纸色、墨色和点缀色读主题变量，明暗切换时重新读取。",
    },
    {
      label: "省电",
      content: "离开视口或页面切到后台时停帧，像素比上限 1.5，尺寸变化时才重设画布，卸载时释放 WebGL 资源。",
    },
    {
      label: "回退与减弱动效",
      content: "不支持 WebGL 时换成同色系的 CSS 渐变。减弱动效时只画一帧静止画面。整块对读屏隐藏。",
    },
  ],
};
