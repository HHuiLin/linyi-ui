import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "liquid-glass-button",
  section: "motion",
  code: "M.02",
  name: "液态玻璃按钮",
  summary: "静止近平面、零形变触感与 1px 边框流光的主按钮组件。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "材质",
      type: "select",
      options: [
        { value: "accent", label: "朱砂薄玻" },
        { value: "clear", label: "清透薄玻" },
        { value: "dark", label: "曜石薄玻" },
      ],
      defaultValue: "accent",
    },
    { key: "radius", label: "圆角", type: "range", min: 8, max: 32, step: 2, unit: "px", defaultValue: 32 },
    { key: "blur", label: "模糊", type: "range", min: 0, max: 14, step: 1, unit: "px", defaultValue: 8 },
    { key: "beam", label: "边框流光", type: "toggle", defaultValue: true },
    { key: "sheen", label: "悬停微光", type: "toggle", defaultValue: true },
  ],
  specs: [
    { label: "使用克制", content: "每页仅用于 1–2 处核心主按钮；静止贴合画布，无厚重投影与渐变鼓包。" },
    { label: "1px 边框流光", content: "通过 @property 与 conic-gradient 裁切至 1px 描边环，浅深双主题下保持单色系克制流转。" },
    { label: "零形变交互", content: "外框不缩放不压扁，悬停显露跟手微光与箭头平移，按压 40ms 收暗触底。" },
  ],
};
