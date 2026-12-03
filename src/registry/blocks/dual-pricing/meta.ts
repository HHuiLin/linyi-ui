import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dual-pricing",
  section: "blocks",
  code: "B.02",
  name: "双栏定价区块",
  summary: "浅色 Free 与暖曜石反色 Pro 对称组合。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "对称材质对比",
      content: "免费版使用温润纸面与 1px 发丝描边，专业版使用反色暖曜石卡片与朱砂状态点。",
    },
    {
      label: "授权周期切换",
      content: "内置一次性买断与团队授权平滑切换开关，价格数值自动对齐等宽数字排版。",
    },
    {
      label: "响应式网格",
      content: "桌面端双栏并列、移动端单栏堆叠，点击方案按钮即时反馈选中状态。",
    },
  ],
};
