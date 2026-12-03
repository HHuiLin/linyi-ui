import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "checkbox",
  section: "ui",
  code: "U.11",
  name: "复选框",
  summary: "基于 Base UI Checkbox 与 CheckboxGroup 原语，支持半选态、成组全选与卡片式勾选。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "样式",
      type: "select",
      options: [
        { value: "default", label: "成组勾选" },
        { value: "card", label: "卡片勾选" },
      ],
      defaultValue: "default",
    },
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
    { key: "invalid", label: "校验错误", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "底层原语",
      content: "基于 @base-ui/react/checkbox 与 checkbox-group 构建，原生支持父子联动半选态与空格键切换。",
    },
    {
      label: "多态卡片",
      content: "内置 CheckboxCard 复合容器，点击整卡或使用键盘聚焦均可直接切换，选中态自动联动细描边高亮。",
    },
    {
      label: "克制动效",
      content: "勾选时对勾沿描边画出，半选时画出短横线。按下微缩。系统开启减少动态效果时标记直接出现。",
    },
  ],
};
