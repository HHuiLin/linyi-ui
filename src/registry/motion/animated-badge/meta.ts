import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "animated-badge",
  section: "motion",
  code: "M.22",
  name: "状态徽章",
  summary: "1% 强调色呼吸圆点与细描边胶囊标识。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    {
      label: "克制配色",
      content: "主体维持表面底色与 1px 细描边，仅在左侧 6px 呼吸圆点处使用语义色。",
    },
    {
      label: "四种状态",
      content: "内置 live、ready、warning 与 paused 四种状态映射，并可独立控制脉冲呼吸。",
    },
    {
      label: "指标附注",
      content: "支持可选 meta 等宽读数（如延迟或进度），兼顾静态标识与交互按钮两种用法。",
    },
  ],
};
