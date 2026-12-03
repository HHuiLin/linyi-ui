import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "agent-activity",
  section: "agents",
  code: "A.12",
  name: "代理活动流",
  summary: "按时间顺序记录读取、检索与构建步骤。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "四类动作节点", content: "通过读取、检索、编辑与校验图标区分阶段，竖向时间轴呈现执行顺序。" },
    { label: "可展开步骤详情", content: "点击任意步骤平滑展开目标路径与输出说明，保留完整排查轨迹。" },
    { label: "运行态与耗时", content: "进行中节点呈现朱砂橙脉动标识，已完成节点标注精确等宽毫秒耗时。" },
  ],
};
