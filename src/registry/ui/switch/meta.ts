import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "switch",
  section: "ui",
  code: "U.04",
  name: "开关",
  summary: "基于 Base UI Switch 原语的液态弹性拨动开关，支持按压延展。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["@base-ui/react", "class-variance-authority", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
      ],
      defaultValue: "md",
    },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    { label: "底层原语", content: "基于 @base-ui/react/switch，内置 role=switch、空格切换与原生表单提交值。" },
    { label: "弹性手感", content: "滑块只用弹簧做位移和横向拉伸，松手后轻轻越过终点再停住，不改宽度。" },
    { label: "双态一致", content: "支持受控与非受控模式，禁用态自动禁止延展并降低透明度。" },
  ],
};
