import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "magnetic-button",
  section: "motion",
  code: "M.44",
  name: "磁吸交互容器",
  summary: "包住任意按钮，鼠标靠近时按钮朝指针偏几个像素，离开后弹回，常用在首屏主按钮和社交图标上。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    { key: "strength", label: "跟随强度", type: "range", min: 0.1, max: 0.8, step: 0.05, defaultValue: 0.35 },
    { key: "max", label: "最大偏移", type: "range", min: 2, max: 16, step: 1, unit: "px", defaultValue: 8 },
  ],
  specs: [
    {
      label: "弹簧直驱",
      content: "偏移写入两个 useSpring（SPRING_SNAPPY），只改 transform，指针移动时不重渲染。",
    },
    {
      label: "不改按钮本身",
      content: "只包一层容器，按钮的焦点、点击与语义原样保留；padding 扩大感应范围但不占布局。",
    },
    {
      label: "触屏与减弱动效",
      content: "触屏指针与开启减弱动效时不偏移，点击直接透传给按钮。",
    },
  ],
};
