import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "message-scroller",
  section: "agents",
  code: "A.26",
  name: "对话滚动",
  summary: "新消息出来时贴着底部，向上滚之后就停在原地。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "linyi-theme"],
  specs: [
    {
      label: "贴着末尾",
      content: "followOutput 开着、读者还在底部时，内容变长会把视口送到最新一行。离底部不超过 followThreshold 像素仍算在末尾。",
    },
    {
      label: "向上就放开",
      content: "滚轮向上、手指上滑，或按上方向键、Page Up、Home，会马上停止跟随。之后的流式输出不再把视口拉回底部。",
    },
    {
      label: "回到最新",
      content: "离开末尾后出现「回到最新」。点它、按 End，或自己向下滚回阈值内，会重新开始跟随。减弱动效时滚动一步到位。",
    },
  ],
};
