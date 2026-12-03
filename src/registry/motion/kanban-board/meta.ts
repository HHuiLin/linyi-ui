import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "kanban-board",
  section: "motion",
  code: "M.48",
  name: "拖拽任务看板",
  summary: "通用的多列看板，卡片可以拖动换列，也能用按钮或 Alt 加方向键移动，卡片内容由你渲染。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    { key: "columnWidth", label: "列宽", type: "range", min: 180, max: 300, step: 10, unit: "px", defaultValue: 220 },
  ],
  specs: [
    {
      label: "三种移动方式",
      content: "鼠标拖放按落点插入；触屏用卡片上的左右按钮；键盘聚焦卡片后 Alt+左右换列、Alt+上下排序。",
    },
    {
      label: "受控数据",
      content: "columns 与 onMove 受控，回调同时给出移动描述和新数组；applyKanbanMove 可在服务端复用同一逻辑。",
    },
    {
      label: "播报与过渡",
      content: "每次移动通过 status 区域播报位置；其余卡片用 layout 位移让位，开启减弱动效时直接换位。",
    },
  ],
};
