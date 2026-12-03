import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "button-group",
  section: "ui",
  code: "U.45",
  name: "按钮组",
  summary: "一组相关按钮共用外框，方向、分隔和尺寸从组上带下来。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "class-variance-authority"],
  registryDependencies: ["button", "separator", "cn", "linyi-theme"],
  params: [
    {
      key: "orientation",
      label: "方向",
      type: "select",
      options: [
        { value: "horizontal", label: "横向" },
        { value: "vertical", label: "纵向" },
      ],
      defaultValue: "horizontal",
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
  ],
  specs: [
    {
      label: "共用外框",
      content: "描边画在组上。组内按钮去掉各自的阴影，按下仍收缩到 0.975。",
    },
    {
      label: "从组继承",
      content: "方向、尺寸和分隔方向写在组上。没单独写尺寸的按钮跟着组走。",
    },
    {
      label: "键盘",
      content: "每一颗按钮仍可 Tab 聚焦，回车或空格触发。焦点环画在按钮内侧。",
    },
  ],
};
