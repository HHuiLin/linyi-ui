import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "send-button",
  section: "motion",
  code: "M.55",
  name: "发送按钮",
  summary: "纸飞机先飞出按钮，发出去之后画出对勾，再飞回来。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  specs: [
    {
      label: "飞出去",
      content: "点下去之后纸飞机向上离开，按钮里换成三个点。回调返回的 Promise 结束前一直停在发送中。",
    },
    {
      label: "飞回来",
      content: "发送成功后画出对勾，停 holdMs 毫秒，纸飞机再从下方回到原位。失败则直接回到待发送，不画对勾。",
    },
    {
      label: "减弱动效",
      content: "减少动态效果时纸飞机不位移，三个点停住，图标之间只做透明度切换。发送中按钮标记为忙碌。",
    },
  ],
};
