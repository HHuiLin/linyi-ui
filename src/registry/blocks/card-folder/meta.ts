import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "card-folder",
  section: "blocks",
  code: "B.44",
  name: "卡套",
  summary: "一张支付卡插在缝线卡套里，按下或往上拖就抽出，再按一下看完整卡号。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "压扁卡套、抽出卡片",
      content: "按下时卡套往底边压扁、正面文字淡出，卡片顺势抬出并略微放大；也可以往上拖，过阈值吸附，否则回落。",
    },
    {
      label: "卡号逐位上卷",
      content: "默认只显示尾号，安全码遮住。按眼睛按钮后圆点逐位上卷成数字，四位一组，复制按钮随之出现。",
    },
    {
      label: "读屏与减弱动效",
      content: "卡套是带卡名、尾号和有效期的按钮，卡片收在袋里时对读屏隐藏。减弱动效时卡套淡出、卡面淡入，卡号直接换。",
    },
  ],
};
