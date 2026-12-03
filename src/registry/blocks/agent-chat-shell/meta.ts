import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "agent-chat-shell",
  section: "blocks",
  code: "B.34",
  name: "三栏 AI 对话应用壳",
  summary: "左侧会话列表与新建，中间流式对话，右侧可折叠的产物与上下文。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "ai",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["chain-of-thought", "branch-switcher", "prompt-input"],
  specs: [
    { label: "三栏随宽度变化", content: "宽屏并排会话、对话和侧栏；窄屏两侧改为盖层，由顶栏按钮打开。" },
    { label: "对话四件套", content: "助手消息可嵌思考折叠条和回复版本切换，底部是指令输入。" },
    { label: "会话与侧栏受控", content: "当前会话、侧栏开关和产物/上下文标签都可受控，新建只在未受控时自己追加。" },
  ],
};
