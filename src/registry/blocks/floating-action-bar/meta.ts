import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "floating-action-bar",
  section: "blocks",
  code: "B.08",
  name: "悬浮操作栏",
  summary: "选中条目后浮现的液态玻璃批量操作栏。",
  tier: "free",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "液态玻璃浮层",
      content: "采用 .lg-bar 背板与轻量工具按钮，仅主操作保留薄液态玻璃与 1px 边框流光。",
    },
    {
      label: "条件弹簧浮现",
      content: "通过 AnimatePresence 监听选中数量，大于 0 时自底部弹入，归零时平滑收起。",
    },
    {
      label: "批量操作集成",
      content: "完整支持复制、归档、删除与取消选择回调，直接配合表格或列表多选状态使用。",
    },
  ],
};
