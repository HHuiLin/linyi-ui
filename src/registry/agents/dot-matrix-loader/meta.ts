import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dot-matrix-loader",
  section: "agents",
  code: "A.02",
  name: "点阵加载器",
  summary: "程序化点阵场，支持波纹、轨道与扫描三种节奏。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: [],
  registryDependencies: [],
  params: [
    {
      key: "mode",
      label: "模式",
      type: "select",
      options: [
        { value: "wave", label: "波纹" },
        { value: "orbit", label: "轨道" },
        { value: "scan", label: "扫描" },
      ],
      defaultValue: "wave",
    },
    { key: "speed", label: "频率", type: "range", min: 0.4, max: 2.6, step: 0.1, unit: "x", defaultValue: 1.2 },
    { key: "grid", label: "密度", type: "range", min: 5, max: 9, step: 2, defaultValue: 7 },
  ],
  specs: [
    { label: "三种波形算法", content: "内置波纹扩散、径向轨道与列向扫描三种轻量级数学场。" },
    { label: "性能控制", content: "通过 IntersectionObserver 自动在离屏时暂停 rAF 循环，零额外 DOM 重排。" },
    { label: "无障碍适配", content: "遵循 prefers-reduced-motion 自动切换为静态定格帧并提供状态语义标签。" },
  ],
};
