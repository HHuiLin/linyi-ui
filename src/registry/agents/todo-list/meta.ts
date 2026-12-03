import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "todo-list",
  section: "agents",
  code: "A.08",
  name: "代理任务清单",
  summary: "实时展示计划步骤的进行中与完成状态。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "三态计划追踪", content: "完整区分已完成、进行中与待执行三类节点，点击条目即可流转状态。" },
    { label: "实时进度条", content: "顶部等宽数字统计与弹簧填充进度条联动更新，直观呈现当前完成度。" },
    { label: "轻快勾选反馈", content: "采用 2 值弹簧缩放过渡与柔和删除线样式，保持界面秩序克制。" },
  ],
};
