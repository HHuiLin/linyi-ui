import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "upvote-button",
  section: "motion",
  code: "M.73",
  name: "赞同按钮",
  summary: "底色自下而上升满，箭头沿方向穿越槽位，顶部飘出加一并滚动票数。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "orientation",
      label: "排布方向",
      type: "select",
      options: [
        { value: "horizontal", label: "横排" },
        { value: "vertical", label: "竖排" },
      ],
      defaultValue: "horizontal",
    },
  ],
  specs: [
    {
      label: "底色升满",
      content: "投票时强调底色通过裁剪区域自底向上铺满胶囊，撤销时更快回落到底部；箭头按增减方向一出一进穿越裁切框。",
    },
    {
      label: "浮标与滚数",
      content: "投票瞬间按钮顶缘飘出一枚加一提示，每次重投独立生成互不打架，票数按位同步向上或向下滚动。",
    },
    {
      label: "横竖双排",
      content: "支持横排胶囊与竖排圆角方块两种形态，节点带 data-orientation 标识，接入触屏守卫与减弱动效回退。",
    },
  ],
};
