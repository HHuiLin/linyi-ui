import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "notification-stack",
  section: "blocks",
  code: "B.06",
  name: "通知中心",
  summary: "支持已读切换与清空操作的通知列表区块。",
  tier: "free",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "状态视图切换",
      content: "顶栏支持全部与未读分组切换，实时同步等宽未读计数徽章与圆点标记。",
    },
    {
      label: "逐条已读与移除",
      content: "点击任意通知即可切换已读或未读状态，支持单条移除、一键全部已读与清空列表。",
    },
    {
      label: "空态可恢复",
      content: "清空后呈现轻量化空状态并内置恢复示例按钮，方便快速验证完整交互链路。",
    },
  ],
};
