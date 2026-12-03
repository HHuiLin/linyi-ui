import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "color-picker",
  section: "ui",
  code: "U.43",
  name: "调色面板",
  summary: "饱和度明度画板加色相、透明度轨道的取色器，HEX、RGB 与 OKLCH 互转，可内嵌或放进浮层。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react", "motion"],
  registryDependencies: [],
  params: [
    { key: "inline", label: "内嵌面板", type: "toggle", defaultValue: true },
    { key: "showAlpha", label: "透明度轨道", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "拖拽不重渲染",
      content: "拖动画板和色轨时只更新 MotionValue 与 CSS 变量，指示点用 transform 移动，松手后才写回状态并回调。",
    },
    {
      label: "三种色值",
      content: "HEX 可直接编辑，RGB 与 OKLCH 只读可复制；OKLCH 按 OKLab 公式换算，便于写进设计变量。",
    },
    {
      label: "键盘",
      content: "画板、色相与透明度都是 role=slider，方向键微调，Shift 加大步长，Home/End 到两端。",
    },
  ],
};
