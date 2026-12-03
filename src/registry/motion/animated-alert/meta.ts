import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "animated-alert",
  section: "motion",
  code: "M.10",
  name: "状态提示条",
  summary: "支持信息、成功、警告、错误四种克制状态切换。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "语义色彩", content: "直接映射 Tailwind v4 语义令牌（info / success / warning / danger），浅深双主题自动校准对比度。" },
    { label: "弹簧切换", content: "提示条进出场采用轻阻尼弹簧过渡，支持单行紧凑态、标题详情态与可关闭操作。" },
    { label: "实时播报", content: "按严重程度自动区分 role=status 与 role=alert，保障屏幕阅读器及时感知状态变化。" },
  ],
};
