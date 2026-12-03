import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "brush-reveal",
  section: "oriental",
  code: "E.19",
  name: "墨迹显现",
  summary: "一笔带毛边与飞白的墨迹从左向右扫开，显现标题、图片或任意内容，滚动进入视口时自动书写。",
  tier: "free",
  since: "2026-11-27",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [{ key: "duration", label: "书写时长", type: "range", min: 0.6, max: 2.4, step: 0.1, unit: "s", defaultValue: 1.2 }],
  specs: [
    { label: "触发", content: "进入视口、挂载时或由 replayKey 手动触发；可开启点击重放。" },
    { label: "性能", content: "只驱动遮罩位置的 CSS 变量，不触发布局；写完即移除遮罩，不留额外合成层。" },
    { label: "无障碍", content: "系统开启减少动态效果时直接显示内容；文字始终在文档中，可被读屏与搜索读取。" },
  ],
};
