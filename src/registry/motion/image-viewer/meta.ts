import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "image-viewer",
  section: "motion",
  code: "M.57",
  name: "图片灯箱",
  summary: "点开缩略图，大图从原位置连同裁切一起长出来，可翻页、轻扫和放大平移。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    { key: "loop", label: "首尾相接", type: "toggle", defaultValue: false },
    { key: "zoomScale", label: "放大倍数", type: "range", min: 1.5, max: 4, step: 0.5, unit: "倍", defaultValue: 2 },
  ],
  specs: [
    {
      label: "从缩略图长出",
      content: "打开时量出缩略图的位置和裁切，大图按同样的裁切从那里放大到画框；关闭时缩回当前这张的缩略图。",
    },
    {
      label: "翻页与放大",
      content: "方向键、按钮和轻扫都能翻页，轻扫按距离和速度判断。双击在点击处放大，放大后可拖动平移，不越过图片边缘。",
    },
    {
      label: "焦点与减弱动效",
      content: "基于 Base UI 对话框，焦点锁在灯箱里，关闭后回到当前这张的缩略图。减弱动效时只做淡入淡出。",
    },
  ],
};
