import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "voice-assistant-stage",
  section: "blocks",
  code: "B.38",
  name: "实时语音交互舞台",
  summary: "语音球、流式转写、静音、打断和输入设备切换。状态由外部传入。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "ai",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["voice-orb"],
  specs: [
    { label: "状态外置", content: "待命、聆听、整理、说话四态可受控。组件不申请麦克风。" },
    { label: "静音与打断", content: "静音时语音球回到待命；整理或说话时可以打断。" },
    { label: "转写区", content: "逐句列出你和助手的文字，未说完的一句可标为进行中。" },
  ],
};
