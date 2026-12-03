import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "voice-orb",
  section: "agents",
  code: "A.01",
  name: "语音光球",
  summary: "随对话状态切换静音、聆听与输出波形。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: [],
  params: [
    {
      key: "state",
      label: "状态",
      type: "select",
      options: [
        { value: "idle", label: "静音" },
        { value: "listening", label: "聆听" },
        { value: "thinking", label: "思考" },
        { value: "speaking", label: "输出" },
      ],
      defaultValue: "listening",
    },
  ],
  specs: [
    { label: "四态反馈", content: "完整区分静音、聆听、思考与输出四种对话态，视觉信号清晰直观。" },
    { label: "声波结构", content: "外圈同心扩散波环配内部动态波形条，无刺眼霓虹与高饱和渐变。" },
    { label: "交互响应", content: "支持点击顺序切换与外部受控状态同步，尊重系统减弱动态偏好。" },
  ],
};
