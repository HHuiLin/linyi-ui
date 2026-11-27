import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "rubbing-reveal",
  section: "oriental",
  code: "E.05",
  name: "金石拓片揭示板",
  summary: "Canvas 模拟拓包擦拭传拓显影，支持乌金拓、蝉翼拓与朱拓三种真实纸墨质感切换。",
  tier: "pro",
  isNew: true,
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "method",
      label: "传拓墨法",
      type: "select",
      options: [
        { value: "wujin", label: "乌金拓" },
        { value: "chanyi", label: "蝉翼拓" },
        { value: "zhuta", label: "朱拓" },
      ],
      defaultValue: "wujin",
    },
    {
      key: "brushSize",
      label: "拓包直径",
      type: "range",
      min: 22,
      max: 56,
      step: 4,
      unit: "px",
      defaultValue: 38,
    },
  ],
  specs: [
    { label: "传拓质感", content: "通过 Canvas 镂空碑刻蒙版与多点有机墨晕扑拓，呈现宣纸白字、周边显墨的真实碑拓层次。" },
    { label: "微交互", content: "支持鼠标/触控持续扑拓显影、实时切换三种墨法，并提供一键全拓与重铺宣纸。" },
    { label: "应用场景", content: "新品神秘揭晓、艺术典藏互动、优惠码/徽章刮拓体验与博物馆级数字展陈。" },
  ],
};
