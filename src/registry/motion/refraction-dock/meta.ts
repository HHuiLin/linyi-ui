import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "refraction-dock",
  section: "motion",
  code: "M.06",
  name: "光学悬浮 Dock",
  summary: "液态玻璃托盘配距离余弦感应放大。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    { key: "magnify", label: "放大倍率", type: "range", min: 1.0, max: 1.65, step: 0.05, unit: "x", defaultValue: 1.38 },
    { key: "distance", label: "感应半径", type: "range", min: 60, max: 180, step: 10, unit: "px", defaultValue: 120 },
  ],
  specs: [
    { label: "零抖动几何", content: "基于固定槽位中心坐标与容器中心相对位移计算余弦权重，避免读取形变节点边界造成的回环抖动。" },
    { label: "弹簧插值", content: "每个图标尺寸由 MotionValue + useSpring 独立驱动，滑过托盘呈现连贯的波浪放大曲线。" },
    { label: "完整交互", content: "悬停或键盘聚焦显示浮标名称，支持左右方向键切换焦点并点击激活当前图标。" },
  ],
};
