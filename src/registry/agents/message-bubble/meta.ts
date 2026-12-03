import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "message-bubble",
  section: "agents",
  code: "A.09",
  name: "消息气泡",
  summary: "高对比问答排版，附带时间戳与复制操作。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "问答对比层级", content: "提问气泡采用反色高对比背景，回复气泡落于纸白卡片表面，对话主次分明。" },
    { label: "元信息与复制", content: "支持等宽时间戳、模型标识与一键剪贴板复制，带自动复位的已复制提示。" },
    { label: "自适应排版", content: "保留自然换行与中文标点间距，在窄卡片与宽对话区均无溢出。" },
  ],
};
