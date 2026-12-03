import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "alert-dialog",
  section: "ui",
  code: "U.17",
  name: "确认对话框",
  summary: "基于 Base UI AlertDialog 原语，专用于不可逆危险操作二次确认，点击遮罩不误关。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "intent",
      label: "确认意图",
      type: "select",
      options: [
        { value: "danger", label: "危险删除" },
        { value: "accent", label: "朱砂强调" },
        { value: "solid", label: "墨黑主操作" },
      ],
      defaultValue: "danger",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "紧凑" },
        { value: "md", label: "标准" },
      ],
      defaultValue: "sm",
    },
  ],
  specs: [
    {
      label: "防误关保护",
      content: "点击外部遮罩不会关闭弹窗，必须显式选择取消、确认或按 Escape 退出。",
    },
    {
      label: "安全焦点落点",
      content: "打开后默认将初始焦点引导至安全的取消按钮，防止用户误触回车执行危险操作。",
    },
    {
      label: "角色语义",
      content: "完整声明 role=alertdialog 并关联标题与说明节点，确保屏幕阅读器优先播报风险提示。",
    },
  ],
};
