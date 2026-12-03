import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "agent-kanban",
  section: "agents",
  code: "A.17",
  name: "多代理任务看板",
  summary: "展示待执行、执行中与已完成三列状态的多代理协同任务流，点击任务卡片可推进状态。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "三态协同列", content: "按待执行、执行中与已完成分组统计任务数量并区分状态色图标。" },
    { label: "点击推进流转", content: "单次点击任务卡即可在三列间切换状态，用于验证多代理编排进度。" },
    { label: "角色标签归属", content: "卡片底部明确标注负责的子代理名称，清晰划分任务边界。" },
  ],
};
