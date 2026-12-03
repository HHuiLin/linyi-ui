import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "streaming-response",
  section: "agents",
  code: "A.07",
  name: "流式输出块",
  summary: "平滑逐段呈现文本与光标状态，支持重新生成。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "实时中断与重播", content: "流式输出过程中支持随时停止，完成后可一键重新生成并自动清理定时器。" },
    { label: "光标与进度读数", content: "生成期间呈现朱砂橙闪烁光标与等宽字符计数，状态变化清晰可辨。" },
    { label: "复制与可访问性", content: "内置剪贴板复制与 aria-live 播报区域，兼顾屏幕阅读器体验。" },
  ],
};
