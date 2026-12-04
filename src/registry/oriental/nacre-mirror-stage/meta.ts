import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "nacre-mirror-stage",
  section: "oriental",
  code: "E.07",
  name: "唐镜螺钿光晕台",
  summary: "八瓣葵花唐镜轮廓配曜黑髹漆与珍珠母贝微折射虹彩，随 3D 指针倾角流转温润贝光。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "iridescence",
      label: "螺钿色晕",
      type: "select",
      options: [
        { value: "celadon", label: "青碧螺钿" },
        { value: "indigo", label: "靛紫夜光" },
        { value: "champagne", label: "暖金贝母" },
      ],
      defaultValue: "celadon",
    },
    {
      key: "intensity",
      label: "虹彩显度",
      type: "range",
      min: 0.3,
      max: 1,
      step: 0.1,
      defaultValue: 0.8,
    },
  ],
  specs: [
    { label: "螺钿光学", content: "在深邃黑漆基底上叠加低饱和度多光谱径向母贝干涉层，折射自然而不刺眼。" },
    { label: "微交互", content: "指针划过触发低阻尼 3D 倾角偏转，镜面内部贝光与外沿描金反光双向游移。" },
    { label: "应用场景", content: "核心藏品展台、高定香氛/腕表主视觉徽标、AI 旗舰模型核心标识。" },
  ],
};
