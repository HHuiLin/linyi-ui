import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "reasoning-tree",
  section: "agents",
  code: "A.13",
  name: "推理过程树",
  summary: "可折叠的多阶段推理轨迹组件，支持耗时标记、执行状态与批量展开收起。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "树状折叠", content: "每一步推理支持独立展开子项详情，顶部提供一键全部展开或收起。" },
    { label: "三态执行指示", content: "清晰区分已完成、进行中与等待状态，右侧等宽字体展示分步耗时。" },
    { label: "平滑弹簧展开", content: "基于 Motion 高度插值展开细节列表，避免内容跳动。" },
  ],
};
