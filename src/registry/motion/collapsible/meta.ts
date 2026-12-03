import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "collapsible",
  section: "motion",
  code: "M.11",
  name: "平滑折叠面板",
  summary: "平滑展开与收起辅助内容，无高度跳动。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "平滑高度", content: "通过 Motion height: auto 弹簧过渡展开与收起内部容器，内容裁切自然无跳帧。" },
    { label: "语义关联", content: "触发按钮与内容区域通过自动生成的 id 绑定 aria-controls 与 aria-expanded。" },
    { label: "双模式状态", content: "同时支持非受控 defaultOpen 与受控 open / onOpenChange，可选右侧计数徽章。" },
  ],
};
