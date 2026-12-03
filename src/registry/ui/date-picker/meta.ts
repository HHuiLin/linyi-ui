import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "date-picker",
  section: "ui",
  code: "U.33",
  name: "日期选择器",
  summary: "基于 Base UI Popover 与 Calendar 组合，支持单日、范围选择、常用快捷区间与一键清空。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme", "calendar"],
  params: [
    {
      key: "mode",
      label: "选择模式",
      type: "select",
      options: [
        { value: "range", label: "日期范围" },
        { value: "single", label: "单日选择" },
      ],
      defaultValue: "range",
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
      key: "showPresets",
      label: "快捷区间",
      type: "toggle",
      defaultValue: true,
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
      label: "快捷预设区间",
      content: "内置今天、近 7 天、近 30 天、本月等常用快捷选项，并支持传入自定义业务预设列表。",
    },
    {
      label: "浮层定位与响应式",
      content: "依托 Base UI Popover 自动翻转防溢出，窄屏下快捷预设与日历面板自动转为上下排布。",
    },
    {
      label: "完整受控与校验态",
      content: "支持受控/非受控值、一键清除、边界日期禁用、错误态描边与 Escape 键关闭回焦。",
    },
  ],
};
