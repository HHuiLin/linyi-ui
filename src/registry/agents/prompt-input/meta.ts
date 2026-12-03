import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "prompt-input",
  section: "agents",
  code: "A.03",
  name: "指令输入框",
  summary: "含模型选择、附件开关与液态玻璃发送按钮。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["lucide-react"],
  registryDependencies: ["dropdown-menu"],
  specs: [
    { label: "智能多行输入", content: "自动根据内容扩展高度，支持 Enter 直接提交与 Shift+Enter 换行。" },
    { label: "可切换模型菜单", content: "复用 Base UI Portal 下拉菜单切换模型，在卡片内展开也不会被裁切。" },
    { label: "上下文开关", content: "提供代码库与联网检索切换胶囊、实时字数统计及液态玻璃发送按钮。" },
  ],
};
