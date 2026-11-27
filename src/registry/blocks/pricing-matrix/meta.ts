import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "pricing-matrix",
  section: "blocks",
  code: "B.11",
  name: "多维定价矩阵",
  summary: "个人/团队席位滑块联动、三组产品 SKU 卡片（含卡内年度/买断切换）与开源基线条。",
  tier: "pro",
  isNew: true,
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "个人与团队联动",
      content: "顶部切换个人与团队模式；团队模式展开 2–50 席位滑块，实时换算三组付费 SKU 的单席与总价。",
    },
    {
      label: "按产品维度拆 SKU",
      content: "区分 UI 与区块版（内置年度/买断切换）、Pro 全量合集与 AI 代理专项套件，Free MIT 开源版以底部精简条呈现。",
    },
    {
      label: "双层同心结构",
      content: "外层 20px 细描边容器嵌套 12px 表面槽，居中全量合集卡使用暖曜石反色与点阵底纹。",
    },
  ],
};
