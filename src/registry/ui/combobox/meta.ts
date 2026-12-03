import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "combobox",
  section: "ui",
  code: "U.30",
  name: "可搜索选择",
  summary: "基于 Base UI Combobox，支持单选、多选标签、分组、清空与异步过滤。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "表面材质",
      type: "select",
      options: [
        { value: "surface", label: "宣纸平面" },
        { value: "well", label: "内嵌浅槽" },
      ],
      defaultValue: "surface",
    },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小 (32px)" },
        { value: "md", label: "中 (36px)" },
        { value: "lg", label: "大 (42px)" },
      ],
      defaultValue: "md",
    },
    {
      key: "multiple",
      label: "多选模式",
      type: "toggle",
      defaultValue: false,
    },
    {
      key: "disabled",
      label: "禁用态",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "输入法安全",
      content: "内置中文输入法组合态识别，拼音选词期间按回车不会误触发选中或提交。",
    },
    {
      label: "多形态组合",
      content: "同一套原语覆盖单选搜索、多选标签（Chips）、分组列表、异步加载态与一键清空。",
    },
    {
      label: "无障碍导航",
      content: "完整支持上下方向键高亮、当前激活项语义声明、Escape 收起与键盘焦点回退。",
    },
  ],
};
