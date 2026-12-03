import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "swipe-card-stack",
  section: "motion",
  code: "M.29",
  name: "手势卡片堆叠",
  summary: "物理弹簧拖拽卡片栈，横向滑动按位移实时旋转并抛出切卡，附翻页音效与键盘切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "threshold",
      label: "切卡阈值",
      type: "range",
      min: 45,
      max: 140,
      step: 5,
      unit: "px",
      defaultValue: 75,
    },
  ],
  specs: [
    {
      label: "GPU 连续拖拽映射",
      content: "使用 useMotionValue 监听水平拖拽 x，经 useTransform 直接映射卡片倾角与透明度，零 React 重渲染。",
    },
    {
      label: "三层景深堆叠",
      content: "后方卡片按层级缩进与微降透明，顶卡划出后以 SPRING_SMOOTH 自然顶升补位。",
    },
    {
      label: "多方式可访问切换",
      content: "支持拖拽抛卡、点击卡片切换与底部圆点指示，并触发轻快翻页气泡音。",
    },
  ],
};
