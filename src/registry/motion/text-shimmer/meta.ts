import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "text-shimmer",
  section: "motion",
  code: "M.34",
  name: "扫光文字",
  summary: "一道高光从文字上反复扫过，常放在生成中、检索中这类等待状态的提示里。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react"],
  registryDependencies: ["linyi-theme"],
  params: [
    { key: "duration", label: "扫过时长", type: "range", min: 1, max: 5, step: 0.5, unit: "s", defaultValue: 2 },
    { key: "spread", label: "高光宽度", type: "range", min: 1, max: 5, step: 0.5, defaultValue: 2 },
  ],
  specs: [
    {
      label: "纯 CSS",
      content: "渐变铺在文字上，用 background-clip:text 裁出字形，只平移背景位置，不需要脚本。",
    },
    {
      label: "多态标签",
      content: "as 可渲染为 span、p、h1–h4 等，baseColor 与 highlightColor 默认取语义文字色，跟随明暗主题。",
    },
    {
      label: "减弱动效",
      content: "系统开启减弱动效时去掉渐变，只显示底色文字，内容仍然清晰可读。",
    },
  ],
};
