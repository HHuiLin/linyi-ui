import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "swipeable-list",
  section: "motion",
  code: "M.68",
  name: "滑动操作列表",
  summary: "列表行往左或往右滑开露出操作，按距离或速度判断开合，同一时间只开一行；可拉到底直接执行。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "fullSwipe", label: "拉到底执行", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "只接管横向",
      content: "先判断方向，横向明显大于纵向才接管，纵向滚动照常。卡面位置是运动值，不每帧更新状态；拉过头加阻尼，松手带着速度用弹簧落到开或合。",
    },
    {
      label: "距离或速度",
      content: "拉开超过轨道一半，或快速轻弹且已拉开一小段，就打开。开了拉到底执行后，拉过整行六成时最外侧的操作撑满整行，松手直接执行。",
    },
    {
      label: "键盘与读屏",
      content: "聚焦到行时出现操作按钮，左右方向键打开对应一侧，回车或空格打开，Escape 收起并还回焦点；收起时操作轨道 inert，打开时播报操作数量。",
    },
  ],
};
