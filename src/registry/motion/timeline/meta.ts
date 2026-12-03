import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "timeline",
  section: "motion",
  code: "M.09",
  name: "版本时间轴",
  summary: "横向可点选里程碑轨道，适合更新日志与进度节点。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    { label: "进度联动", content: "里程碑连接线随当前节点沿弹簧曲线连续伸缩，激活外环通过 layoutId 平滑滑动。" },
    { label: "键盘切换", content: "基于 tablist / tab 语义与漫游 tabindex，支持左右方向键与 Home / End 快速巡检节点。" },
    { label: "详情卡片", content: "节点下方平滑切换版本日期与摘要说明，紧凑模式自动收束为单行等宽读数。" },
  ],
};
