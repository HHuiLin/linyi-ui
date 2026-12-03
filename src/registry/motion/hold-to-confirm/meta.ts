import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "hold-to-confirm",
  section: "motion",
  code: "M.26",
  name: "长按确认按钮",
  summary: "面向危险与不可逆操作的长按蓄力确认控件，零重排弹簧填充进度与松手弹性回退。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "holdMs",
      label: "蓄力时长",
      type: "range",
      min: 600,
      max: 2000,
      step: 100,
      unit: "ms",
      defaultValue: 1100,
    },
    {
      key: "tone",
      label: "语义风格",
      type: "select",
      options: [
        { value: "danger", label: "朱砂警示" },
        { value: "solid", label: "墨色确认" },
      ],
      defaultValue: "danger",
    },
  ],
  specs: [
    {
      label: "防误触物理交互",
      content: "使用 useMotionValue + SPRING_PROGRESS 直驱 clipPath 蓄力，中途松手即时回弹归零，无每帧 React 重渲染。",
    },
    {
      label: "双层高对比蒙版",
      content: "底层与反色顶层共享同一 clipPath 进度蒙版，填充越过文字边缘时字符反色过渡锐利清晰。",
    },
    {
      label: "音效与键盘支持",
      content: "支持鼠标、触摸长按与键盘 Space/Enter 蓄力，完成瞬间播放成功和弦。",
    },
  ],
};
