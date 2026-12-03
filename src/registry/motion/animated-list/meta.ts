import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "animated-list",
  section: "motion",
  code: "M.46",
  name: "动态事件队列",
  summary: "新事件从顶部弹入、旧事件依次下移的列表，用于通知流、部署记录和代理执行日志。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    { key: "interval", label: "演示间隔", type: "range", min: 800, max: 4000, step: 200, unit: "ms", defaultValue: 1600 },
  ],
  specs: [
    {
      label: "受控数据",
      content: "items 完全由外部传入，第一项显示在最上面；maxVisible 限制条数，超出的从底部淡出。",
    },
    {
      label: "只动 transform",
      content: "新条目以 SPRING_SNAPPY 压入，其余条目用 layout 位移让位，不改高度；开启减弱动效时直接出现。",
    },
    {
      label: "演示步进与读屏",
      content: "useAnimatedListStepper 按间隔逐条压入，可暂停与清空；列表是 aria-live 区域，只播报新增条目。",
    },
  ],
};
