import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "approval-card",
  section: "agents",
  code: "A.04",
  name: "工具审批卡",
  summary: "清晰呈现待执行命令，提供允许与拒绝双向操作。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "风险分级", content: "区分低、中、高风险语义标签与工具类型标识，降低误操作概率。" },
    { label: "可展开上下文", content: "折叠展示工作目录与执行参数，既保持卡片紧凑又保留完整审计信息。" },
    { label: "双向决策态", content: "提供拒绝、允许与本次会话始终允许操作，状态切换使用弹簧过渡。" },
  ],
};
