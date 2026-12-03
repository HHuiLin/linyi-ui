import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "beam-flow",
  section: "blocks",
  code: "B.19",
  name: "节点流光拓扑",
  summary: "面向 AI 代理与多端集成的贝塞尔光束拓扑图，支持点击切换聚焦链路并触发轻触音效。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "speed",
      label: "流光周期",
      type: "range",
      min: 1.2,
      max: 4,
      step: 0.2,
      unit: "s",
      defaultValue: 2.4,
    },
  ],
  specs: [
    {
      label: "零重排 SVG 光束",
      content: "采用 strokeDashoffset GPU 动画沿三次贝塞尔路径输送脉冲光束，支持减少动态偏好自动降级。",
    },
    {
      label: "多代理拓扑交互",
      content: "点击左侧输入源（Claude / Codex / Gemini）可单独高亮对应数据链路，清晰表达架构流向。",
    },
    {
      label: "同心圆角容器",
      content: "所有节点采用统一发丝描边与温暖底色，在浅色宣纸与深色端砚主题下均保持清晰对比。",
    },
  ],
};
