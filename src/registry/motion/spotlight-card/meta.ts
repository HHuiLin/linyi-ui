import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "spotlight-card",
  section: "motion",
  code: "M.42",
  name: "边界追光卡片",
  summary: "鼠标移过卡片时，1px 边框和卡面跟着指针亮起一圈柔光，适合特性网格和价格卡。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "表面",
      type: "select",
      options: [
        { value: "surface", label: "纸面" },
        { value: "well", label: "内凹" },
        { value: "ink", label: "墨底" },
      ],
      defaultValue: "surface",
    },
    { key: "size", label: "光斑直径", type: "range", min: 160, max: 560, step: 40, unit: "px", defaultValue: 320 },
    { key: "borderGlow", label: "边界发亮", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "零重渲染",
      content: "指针移动只在卡片上写 --mx 与 --my 两个变量，光斑由径向渐变跟随，React 不参与。",
    },
    {
      label: "只亮边框",
      content: "边框层用 mask 的 exclude 合成只露出 1px 边，卡面柔光单独一层，两者都能关闭。",
    },
    {
      label: "触屏",
      content: "触屏指针直接忽略，不会在点按后留下光斑；颜色与直径通过 spotlightColor、size 调整。",
    },
  ],
};
