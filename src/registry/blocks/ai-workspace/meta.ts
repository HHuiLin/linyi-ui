import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ai-workspace",
  section: "blocks",
  code: "B.01",
  name: "AI 对话工作台",
  summary: "完整问答流、点阵思考态与液态玻璃输入栏。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "ai",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "多模型切换",
      content: "顶栏支持实时切换推理模型与预设提示词，内置流式延迟响应与卸载定时器清理。",
    },
    {
      label: "点阵思考态",
      content: "使用纯 CSS 与 Motion 驱动的 3×3 点阵脉冲反馈，零外部画布依赖即可独立运行。",
    },
    {
      label: "玻璃输入栏",
      content: "底部采用液态玻璃胶囊容器与朱砂发送钮，支持回车提交、消息复制与无障碍标签。",
    },
  ],
};
