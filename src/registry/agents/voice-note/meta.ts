import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "voice-note",
  section: "agents",
  code: "A.27",
  name: "语音条",
  summary: "圆钮向两边张开成录音条，可以丢掉或发出去。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  specs: [
    {
      label: "从圆钮长出",
      content: "点麦克风之后，录音条以圆钮为中心向两边张开。里面有丢弃、计时、波形和发送。组件不打开麦克风。",
    },
    {
      label: "丢掉或发出",
      content: "开始后焦点移到发送。Escape 或丢弃会收回录音条，并把焦点还给麦克风。发送后圆钮短暂显示对勾，再回到可再录。",
    },
    {
      label: "音量与减弱动效",
      content: "level 从 0 到 1 推动波形。不传时波形自己轻轻起伏。减弱动效时录音条只淡入，波形和圆点都停住。",
    },
  ],
};
