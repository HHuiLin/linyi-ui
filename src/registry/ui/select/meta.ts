import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "select",
  section: "ui",
  code: "U.09",
  name: "选择器",
  summary: "基于 Base UI Select 原语，支持键盘检索、分组标签与同心弹层定位。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: [],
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
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "键盘与焦点", content: "内置方向键切换、首字母定位与 Esc 关闭，焦点自动回到触发按钮。" },
    { label: "同宽弹层", content: "面板宽度对齐触发器，打开时从触发器一侧长出。系统开启减少动态效果时直接出现。" },
    { label: "分组与分隔", content: "原生支持 SelectGroup、SelectLabel 与 SelectSeparator 结构化编排。" },
  ],
};
