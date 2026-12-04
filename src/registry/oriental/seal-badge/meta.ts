import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "seal-badge",
  section: "oriental",
  code: "E.20",
  name: "朱印徽标",
  summary: "以篆刻印章表达状态、等级与价格的徽标：方章、圆章、条章，朱文白文两种刻法，可点击盖章。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "刻法",
      type: "select",
      options: [
        { value: "bai", label: "白文（红底）" },
        { value: "zhu", label: "朱文（红字）" },
      ],
      defaultValue: "bai",
    },
  ],
  specs: [
    { label: "印泥质感", content: "SVG 位移滤镜做出刀刻毛边，低频噪点做出印泥不匀，只在首次渲染时计算。" },
    { label: "排字", content: "四字章按右列先读排布，三字章右一左二，条章适合价格与等级文字。" },
    { label: "盖章", content: "可选点击盖章：放大后弹簧落下并带 2° 手工偏角；默认作为静态徽标并提供读屏标签。" },
  ],
};
