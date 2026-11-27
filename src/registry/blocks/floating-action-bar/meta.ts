import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "floating-action-bar",
  section: "blocks",
  code: "B.08",
  name: "悬浮操作栏",
  summary: "选中条目后浮现的液态玻璃批量操作栏。",
  tier: "free",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "液态玻璃浮层",
      content: "采用 .lg-bar 光学背板与 .lg-btn 按钮组合，在浅色宣纸与暖曜石背景均保持清晰层次。",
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
