import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ink-ring",
  section: "oriental",
  code: "E.21",
  name: "墨圈",
  summary: "一笔墨画成的加载圈，墨头浓、墨尾带飞白，旋转时墨尾随之呼吸。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["linyi-theme"],
  params: [{ key: "size", label: "尺寸", type: "range", min: 24, max: 72, step: 2, unit: "px", defaultValue: 44 }],
  specs: [
    { label: "笔触", content: "SVG 位移滤镜让圆环边缘带毛笔的粗糙感，墨尾用断续虚线表现飞白。" },
    { label: "性能", content: "只做旋转与虚线偏移动画，滤镜为静态计算，不随帧重算。" },
    { label: "无障碍", content: "带 role=status 与可读标签；减少动态效果时停止旋转。" },
  ],
};
