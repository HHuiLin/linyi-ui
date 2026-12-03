import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "anodized-metal-card",
  section: "motion",
  code: "M.05",
  name: "阳极金属翻转卡",
  summary: "3D 光泽跟手倾斜，点击 180° 翻转查看背面参数。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: [],
  registryDependencies: [],
  params: [
    { key: "tilt", label: "倾角", type: "range", min: 0, max: 18, step: 1, unit: "°", defaultValue: 10 },
    { key: "sheen", label: "光泽", type: "range", min: 0, max: 1, step: 0.1, defaultValue: 0.8 },
  ],
  specs: [
    { label: "立体翻转", content: "双面 preserve-3d 与 backface-visibility 配合，指针微倾与 180° 翻转平滑衔接。" },
    { label: "金属光泽", content: "通过 CSS 变量实时驱动对角拉丝高光位移，支持自定义倾角上限与光泽不透明度。" },
    { label: "无障碍交互", content: "支持点击及键盘 Enter / Space 翻转，并可通过 front / back 插槽定制卡片双面内容。" },
  ],
};
