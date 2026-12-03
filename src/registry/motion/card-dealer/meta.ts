import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "card-dealer",
  section: "motion",
  code: "M.70",
  name: "发牌桌",
  summary: "牌堆、扇形手牌和弃牌堆，改卡片所在的区就是发牌；卡片沿弧线飞过去并翻面，悬停时抬起、邻居让位。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "spread", label: "手牌间距", type: "range", min: 24, max: 64, step: 2, unit: "px", defaultValue: 46 }],
  specs: [
    {
      label: "数据驱动",
      content: "每张卡只有标识、所在区和名字，改区就是发牌或出牌。卡片始终挂着，换区变成一次沿上鼓弧线的飞行，途中三维翻面；手牌换顺序时做一次小跳。",
    },
    {
      label: "依次起飞",
      content: "几张一起动时按顺序起飞，间隔约 45 毫秒，总的错峰时间有上限。窄桌自动收紧扇形间距和角度，桌面尺寸变化时直接重排，不播飞行。",
    },
    {
      label: "键盘与读屏",
      content: "传入选牌回调后手牌每张是按钮，按扇形顺序排，左右方向键在牌之间移动；发牌、出牌后播报张数。牌堆和弃牌堆对读屏隐藏。减弱动效时直接到位。",
    },
  ],
};
