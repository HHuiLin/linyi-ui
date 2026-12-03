import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tool-call-timeline",
  section: "agents",
  code: "A.22",
  name: "工具调用瀑布流",
  summary: "按开始时间和耗时把一轮里的工具调用画成瀑布条，哪些并发、哪一步最慢一眼可见，点开看输入输出。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [{ key: "live", label: "实时推进", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "相对时间轴",
      content: "每条调用给出 startMs 与 durationMs，横轴按本轮总耗时等比排布；运行中的调用按 nowMs 画到此刻。",
    },
    {
      label: "裁切而非拉伸",
      content: "条形用 clipPath inset 裁出起止区间并保留圆角，变化时只过渡 clip-path，不改宽度与位置。",
    },
    {
      label: "可展开详情",
      content: "每行是带 aria-expanded 的按钮，展开后并排显示输入与输出；expandedId 可受控，读屏读出状态与开始时间。",
    },
  ],
};
