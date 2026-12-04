import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "inlay-stele",
  section: "oriental",
  code: "E.03",
  name: "错金银规格碑",
  summary: "商周青铜铜绿包浆与错金银掠光参数铭牌，支持青铜错金、素宣碑石与乌银墨碑三态质感切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "finish",
      label: "铭牌材质",
      type: "select",
      options: [
        { value: "bronze", label: "青铜错金" },
        { value: "stone", label: "素宣碑石" },
        { value: "silver", label: "乌银墨碑" },
      ],
      defaultValue: "bronze",
    },
    {
      key: "luster",
      label: "掠金强度",
      type: "range",
      min: 0.2,
      max: 1,
      step: 0.1,
      defaultValue: 0.75,
    },
  ],
  specs: [
    { label: "青铜包浆", content: "以细腻氧化铜绿微粒层叠深沉青铜底色，点击可实时切换碑石与乌银质感。" },
    { label: "错金掠光", content: "指针掠过时，暖金/冷银金属高光沿对角柔顺滑过等宽指标与题铭。" },
    { label: "应用场景", content: "硬件与器物核心规格卡、版本发行碑铭、高端商品核心参数展牌。" },
  ],
};
