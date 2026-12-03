import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dynasty-palette-studio",
  section: "oriental",
  code: "E.16",
  name: "历代材质样式工坊",
  summary: "将商周青铜、汉唐朱漆、宋代素宣天青、明代花梨与清代霁蓝封装为可实时切换并复制的 CSS 样式系统。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "dynasty",
      label: "历代样式",
      type: "select",
      options: [
        { value: "zhou", label: "商周青铜" },
        { value: "han", label: "汉唐朱漆" },
        { value: "song", label: "宋代素宣" },
        { value: "ming", label: "明代花梨" },
        { value: "qing", label: "清代霁蓝" },
      ],
      defaultValue: "song",
    },
  ],
  specs: [
    { label: "整套样式体系", content: "不仅是单点组件，而是覆盖背景、表层、强调色与微粒肌理的五朝代完整样式预设。" },
    { label: "质感切换与导出", content: "切换朝代时实时呈现对应材质表面变化，并支持一键复制完整 CSS Custom Properties。" },
    { label: "应用场景", content: "设计系统主题切换器、东方品牌多系列官网换肤与设计师交付样式面板。" },
  ],
};
