import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "cart-button",
  section: "motion",
  code: "M.75",
  name: "加购按钮",
  summary: "数量为零时显示加购主按钮，点下就地变形为步进器，减回零再收拢还原。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "tone",
      label: "配色",
      type: "select",
      options: [
        { value: "accent", label: "朱砂" },
        { value: "ink", label: "墨色" },
      ],
      defaultValue: "accent",
    },
    { key: "fullWidth", label: "撑满定宽", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "就地变形",
      content: "零态展示加入购物车主按钮，点下后外层胶囊按实测宽度弹簧过渡为步进器，减号与加号从中心向两侧展开；清零时反向合拢还原。",
    },
    {
      label: "语义切换",
      content: "数量为 1 时左侧按钮翻换为垃圾桶移出图标，大于 1 时切换为减号，中间等宽数字按增减方向逐位滚动。",
    },
    {
      label: "焦点衔接",
      content: "由用户触发切面时自动把焦点移到加号或还回加购按钮，并支持方向键、Home 与 End 快捷增减；减弱动效时只做短促淡换。",
    },
  ],
};
