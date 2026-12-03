import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "radio-group",
  section: "ui",
  code: "U.12",
  name: "单选组",
  summary: "基于 Base UI RadioGroup 与 Radio 原语，支持列表态、卡片单选态与方向键切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "形态",
      type: "select",
      options: [
        { value: "card", label: "卡片单选" },
        { value: "list", label: "列表单选" },
      ],
      defaultValue: "card",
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
    {
      key: "orientation",
      label: "排列",
      type: "select",
      options: [
        { value: "vertical", label: "纵向" },
        { value: "horizontal", label: "横向" },
      ],
      defaultValue: "vertical",
    },
    { key: "invalid", label: "校验错误", type: "toggle", defaultValue: false },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "底层原语",
      content: "基于 @base-ui/react/radio-group 与 radio 构建，完整支持方向键循环导航与受控/非受控值绑定。",
    },
    {
      label: "列表与卡片",
      content: "同时提供轻量化 RadioGroupItem 与带标题说明的 RadioGroupCard，适配表单设置与方案切换。",
    },
    {
      label: "选中圆点",
      content: "同一组共用一个圆点，切换时滑到新的选中项。系统开启减少动态效果时，圆点直接出现在新位置。",
    },
  ],
};
