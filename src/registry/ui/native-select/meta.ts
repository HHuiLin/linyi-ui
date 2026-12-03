import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "native-select",
  section: "ui",
  code: "U.50",
  name: "原生选择",
  summary: "给系统自带的选择框套一层样式，选项列表仍由系统弹出。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
      ],
      defaultValue: "md",
    },
    { key: "invalid", label: "错误", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "系统列表",
      content: "只画外框和下拉箭头。选项仍是原生 option，不另做浮层。",
    },
    {
      label: "键盘",
      content: "聚焦后用方向键改选项，跟系统选择框一致。禁用时不能打开。",
    },
    {
      label: "错误轻晃",
      content: "从有效变成错误时外框横向轻晃一次，并标上 aria-invalid。减弱动效时不晃。",
    },
  ],
};
