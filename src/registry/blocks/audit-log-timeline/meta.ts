import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "audit-log-timeline",
  section: "blocks",
  code: "B.33",
  name: "审计日志流",
  summary: "按操作人、动作类型与日期筛选的日志表，按天分组，点击一行在侧边抽屉查看变更详情。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["sheet"],
  specs: [
    { label: "筛选受控", content: "操作人、动作与起止日期都可受控，筛选后实时播报条数，有条件时显示清除筛选。" },
    { label: "变更抽屉", content: "点击行或行尾按钮打开 sheet；changes 含 before 与 after 时逐字段列出差异，并附原始数据。" },
    { label: "窄屏滚动", content: "日志表最小宽度 640px，窄屏横向滚动，滚动区与原始数据块都可用键盘聚焦。" },
  ],
};
