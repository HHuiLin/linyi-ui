import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "tool-result",
  section: "agents",
  code: "A.06",
  name: "工具调用结果",
  summary: "可折叠展开的结构化工具输入与返回状态。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "三态执行标识", content: "清晰区分执行中、成功与异常状态，并在头部标注耗时毫秒数。" },
    { label: "平滑展开面板", content: "弹簧驱动高度过渡，结构化呈现 JSON 输入参数与返回摘要。" },
    { label: "一键复制输出", content: "内置剪贴板复制与状态回退提示，便于快速排查代理调用链路。" },
  ],
};
