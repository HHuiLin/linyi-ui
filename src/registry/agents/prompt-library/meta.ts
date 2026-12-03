import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "prompt-library",
  section: "agents",
  code: "A.18",
  name: "提示词模板库",
  summary: "带占位变量编辑与实时拼装预览的结构化提示词模板选择器。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "变量实时替换", content: "编辑 target 与 tone 输入框时即时拼装完整指令文本。" },
    { label: "分类模板切换", content: "内置代码审查、组件生成与发版记录三套常用模板，可扩展自定义列表。" },
    { label: "一键复制输出", content: "底部内嵌槽集成液态玻璃复制按钮与已复制状态反馈。" },
  ],
};
