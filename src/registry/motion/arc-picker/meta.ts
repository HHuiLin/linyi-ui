import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "arc-picker",
  section: "motion",
  code: "M.12",
  name: "弧形选择器",
  summary: "沿圆弧分布的刻度选择器，适合档位与时段调节。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    { label: "极坐标排布", content: "按半圆极坐标均分刻度节点，SVG 虚线底轨配合实线进度弧实时映射选中位置。" },
    { label: "焦点光球", content: "朱砂色激活球体通过 layoutId 在圆弧节点间弹性跃迁，下方同步刷新等宽读数。" },
    { label: "无障碍操作", content: "采用 radiogroup / radio 语义与漫游 tabindex，支持左右方向键与 Home / End 快速调档。" },
  ],
};
