import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "prompt-suggestions",
  section: "agents",
  code: "A.24",
  name: "快捷指令卡片",
  summary: "空对话时摆出几张可点击的起始指令，可以分组或平铺，点击后把完整提示词回填到输入框。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "card", label: "卡片" },
        { value: "chip", label: "胶囊" },
      ],
      defaultValue: "card",
    },
    { key: "grouped", label: "分组", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "标题与提示词分开",
      content: "卡片显示简短标题，点击时回传 prompt 中的完整提示词；没有 prompt 时使用标题。",
    },
    {
      label: "按宽度排列",
      content: "卡片模式用容器查询，窄时单列、变宽后两列或三列；胶囊模式自动换行，适合放在输入框上方。",
    },
    {
      label: "图标插槽",
      content: "每条指令可带图标，分组标题作为区域名称供读屏识别，按钮都有清晰的可访问名称。",
    },
  ],
};
