import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "song-mist-hero",
  section: "oriental",
  code: "E.11",
  name: "宋画烟岚山水首屏",
  summary: "以水墨晕染云岚与三远景深替代矢量线条，支持素宣晨雾、端砚夜泊与青绿江山三种画境切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "mood",
      label: "山水画境",
      type: "select",
      options: [
        { value: "morning", label: "素宣晨雾" },
        { value: "night", label: "端砚夜泊" },
        { value: "qinglv", label: "青绿江山" },
      ],
      defaultValue: "morning",
    },
    {
      key: "mistDensity",
      label: "烟岚浓度",
      type: "range",
      min: 0.3,
      max: 1,
      step: 0.1,
      defaultValue: 0.75,
    },
  ],
  specs: [
    { label: "去线形水墨", content: "完全摒弃生硬矢量山峰轮廓线，通过多层羽化墨晕、柔焦云气与楮纸肌理营造湿墨渗纸感。" },
    { label: "质感变化", content: "切换画境时纸底、远岚、近墨与朱砂印章整体连续过渡，指针移动带动三远墨层缓慢呼吸错位。" },
    { label: "应用场景", content: "独立设计品牌官网首屏、数字美术馆主视觉、东方生活方式与高定产品发布页。" },
  ],
};
