import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "hero-split",
  section: "blocks",
  code: "B.13",
  name: "双栏产品首屏",
  summary: "非对称双栏着陆页首屏区块，右侧内置可切换实时状态卡片与底部指标栏。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "双栏非对称结构", content: "左侧呈现主标题、主次操作与三项核心指标，右侧嵌套交互状态面板。" },
    { label: "双模式状态预览", content: "通过弹簧胶囊切换接口延迟与界面渲染两组状态数据。" },
    { label: "同心容器层级", content: "外层 20px 卡片配合 12px 内槽与暖曜石展示窗，适配浅深双主题。" },
  ],
};
