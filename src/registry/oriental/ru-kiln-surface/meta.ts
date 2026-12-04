import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ru-kiln-surface",
  section: "oriental",
  code: "E.01",
  name: "宋窑釉面容器",
  summary: "宋代五大名窑（汝/官/哥/建/定）次表面釉光、紫口铁足边晕与跟手脂光质感容器。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "kiln",
      label: "名窑釉色",
      type: "select",
      options: [
        { value: "ru", label: "汝窑天青" },
        { value: "guan", label: "官窑粉青" },
        { value: "ge", label: "哥窑米黄" },
        { value: "jian", label: "建窑曜变" },
        { value: "ding", label: "定窑牙白" },
      ],
      defaultValue: "ru",
    },
    {
      key: "sheen",
      label: "釉面脂光",
      type: "range",
      min: 0.2,
      max: 1,
      step: 0.1,
      defaultValue: 0.7,
    },
    {
      key: "mineral",
      label: "窑变微粒",
      type: "range",
      min: 0,
      max: 0.35,
      step: 0.05,
      defaultValue: 0.18,
    },
  ],
  specs: [
    { label: "质感结构", content: "摒弃平面线框，以多层釉下径向散射、窑变微颗粒肌理与温润内收边晕呈现真实陶瓷质感。" },
    { label: "微交互", content: "指针移动驱动柔润玉脂高光平滑游走，切换窑口时釉色、明度与对比度连续过渡。" },
    { label: "适用场景", content: "典藏内容容器、高端产品说明卡、东方品牌主视觉底板与质感换肤底座。" },
  ],
};
