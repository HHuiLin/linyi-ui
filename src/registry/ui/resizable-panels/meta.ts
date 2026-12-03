import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "resizable-panels",
  section: "ui",
  code: "U.38",
  name: "可调分栏容器",
  summary: "横向或纵向可拖拽的分栏布局，可以嵌套，适合编辑器、文件管理与左右对照的工作区。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["class-variance-authority"],
  registryDependencies: [],
  params: [
    {
      key: "direction",
      label: "排列方向",
      type: "select",
      options: [
        { value: "horizontal", label: "横向" },
        { value: "vertical", label: "纵向" },
      ],
      defaultValue: "horizontal",
    },
    { key: "withGrip", label: "显示握把", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "拖拽不重渲染",
      content: "拖动中直接写面板的 flex-grow，松手后才写回状态并回调 onLayout，大面板内容不会逐帧重绘。",
    },
    {
      label: "约束与复位",
      content: "每块面板可设 minSize 与 maxSize，只在相邻两块之间转移占比；双击或回车恢复初始比例。",
    },
    {
      label: "分隔条语义",
      content: "分隔条为 role=separator，带当前值与可调范围，方向键按 keyboardStep 步进，Home/End 到边界。",
    },
  ],
};
