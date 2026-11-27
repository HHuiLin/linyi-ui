import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "toast-stack",
  section: "motion",
  code: "M.20",
  name: "通知堆叠",
  summary: "多层叠放轻提示，悬停自动展开全部条目。",
  tier: "pro",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "层叠展开",
      content: "默认以景深缩放叠放节省空间，悬停、聚焦或点击时以弹簧平滑展开全部通知。",
    },
    {
      label: "语义状态",
      content: "每条通知以 1% 语义状态点区分强调、成功与提醒，正文保持高对比中性字色。",
    },
    {
      label: "逐条关闭",
      content: "展开态提供独立关闭按钮，移除条目后其余通知自动补位重排。",
    },
  ],
};
