import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "lattice-aperture",
  section: "oriental",
  code: "E.02",
  name: "苏作花窗借景框",
  summary: "以粉墙黛瓦实墙镂空景窗承载多层水墨烟岚，指针移动产生「移步换景」景深视差。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "aperture",
      label: "窗景形制",
      type: "select",
      options: [
        { value: "moon", label: "月洞门" },
        { value: "begonia", label: "海棠窗" },
        { value: "octagon", label: "八角窗" },
        { value: "vase", label: "净瓶窗" },
      ],
      defaultValue: "moon",
    },
    {
      key: "depth",
      label: "借景视差",
      type: "range",
      min: 6,
      max: 24,
      step: 2,
      unit: "px",
      defaultValue: 14,
    },
  ],
  specs: [
    { label: "框景材质", content: "外墙采用暖白灰泥肌理与真实洞口内壁暗影，内景采用多层羽化水墨烟岚替代生硬矢量线条。" },
    { label: "空间微交互", content: "指针划过窗面时，远月、中岚与近竹影按不同倍率平滑错位，还原园林步移景异的呼吸感。" },
    { label: "应用场景", content: "作品集视觉窗口、建筑文旅画廊、品牌章节配图与沉浸式内容封面。" },
  ],
};
