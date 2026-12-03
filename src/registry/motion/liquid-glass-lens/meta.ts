import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "liquid-glass-lens",
  section: "motion",
  code: "M.01",
  name: "WebGL 折射透镜",
  summary: "实时 Snell 曲面折射、RGB 边缘色散与液态融合。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: [],
  registryDependencies: [],
  params: [
    { key: "refract", label: "折射", type: "range", min: 0, max: 1.5, step: 0.05, defaultValue: 0.85 },
    { key: "disp", label: "色散", type: "range", min: 0, max: 1.6, step: 0.05, defaultValue: 0.75 },
    { key: "blur", label: "柔雾", type: "range", min: 0, max: 1.0, step: 0.02, defaultValue: 0.12 },
    { key: "bezel", label: "倒角", type: "range", min: 10, max: 40, step: 1, unit: "px", defaultValue: 24 },
    { key: "merge", label: "液态融合", type: "toggle", defaultValue: true },
  ],
  specs: [
    { label: "常见问题", content: "SVG backdrop-filter 在 Safari 与 Firefox 失效，无法保持跨端一致折射。" },
    { label: "核心参数", content: "WebGL 1 Fragment Shader、Snell 曲面法线折射、RGB 通道分离与 smin 融合。" },
    { label: "验收标准", content: "60fps 跟手拖动，文字与网格穿过边缘产生连续曲面弯曲与棱镜色散。" },
  ],
};
