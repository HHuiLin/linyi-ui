import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "slider",
  section: "ui",
  code: "U.06",
  name: "滑块",
  summary: "基于 Base UI Slider 原语，支持单值与双端点范围选择及标尺刻度。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    { key: "range", label: "双端点范围", type: "toggle", defaultValue: false },
    { key: "showTicks", label: "标尺刻度", type: "toggle", defaultValue: true },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "单双自适应", content: "传入数值自动渲染单滑块，传入二元数组自动渲染双端点区间滑块。" },
    { label: "精确键盘步进", content: "支持方向键微调、PageUp/PageDown 大步进与 Home/End 快速归端。" },
    { label: "等宽读数", content: "内置 tabular-nums 等宽实时读数，拖动过程中数值宽度不跳动。" },
  ],
};
