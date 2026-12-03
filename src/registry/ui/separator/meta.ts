import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "separator",
  section: "ui",
  code: "U.27",
  name: "分割线",
  summary: "基于 Base UI Separator 原语，提供水平、垂直发丝分割线与居中文字标注变体。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: false,
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "orientation",
      label: "方向",
      type: "select",
      options: [
        { value: "horizontal", label: "水平" },
        { value: "vertical", label: "垂直" },
      ],
      defaultValue: "horizontal",
    },
    {
      key: "tone",
      label: "对比度",
      type: "select",
      options: [
        { value: "subtle", label: "发丝细线" },
        { value: "strong", label: "清晰描边" },
      ],
      defaultValue: "subtle",
    },
  ],
  specs: [
    {
      label: "无障碍语义",
      content: "自动输出 role=separator 与 aria-orientation 属性，清晰划分内容区块边界。",
    },
    {
      label: "标注插槽",
      content: "水平分割线支持直接传入 label 属性，用于登录表单或分组标题的居中说明。",
    },
    {
      label: "发丝层级",
      content: "消费 --line-subtle 与 --line-strong 语义变量，在浅深主题中均保持克制通透。",
    },
  ],
};
