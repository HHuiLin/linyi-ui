import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "scroll-roller",
  section: "oriental",
  code: "E.23",
  name: "卷轴展开容器",
  summary: "像打开手卷一样从中间向两侧展开内容，两根木轴随之滚到两端，可在进入视口时自动展开。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["motion"],
  registryDependencies: ["linyi-theme"],
  params: [
    { key: "duration", label: "展开时长", type: "range", min: 0.4, max: 2.4, step: 0.2, unit: "s", defaultValue: 1.2 },
    { key: "openOnView", label: "进入视口展开", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "clipPath 舒展",
      content: "画心用 clipPath inset 从中缝向两侧打开，木轴只做 x 位移，整个过程不改宽度与布局。",
    },
    {
      label: "材质变量",
      content: "木轴、轴头、绫边与画心底色分别由 --oriental-scroll-axis、-knob、-mount、-paper 等变量控制，可整体换色。",
    },
    {
      label: "受控与无障碍",
      content: "open 可受控；展开按钮带 aria-expanded，收起时画心设为 inert，减弱动效时直接切换。",
    },
  ],
};
