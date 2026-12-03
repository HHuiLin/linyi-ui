import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "range-slider",
  section: "motion",
  code: "M.21",
  name: "精密范围滑块",
  summary: "刻度标尺滑块配实时数值读数。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react"],
  registryDependencies: [],
  params: [
    {
      key: "step",
      label: "刻度步长",
      type: "select",
      options: [
        { value: "5", label: "5" },
        { value: "10", label: "10" },
        { value: "20", label: "20" },
      ],
      defaultValue: "10",
    },
    {
      key: "showLabels",
      label: "刻度数值",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "刻度标尺",
      content: "轨道下方按步长绘制主次刻度线与刻度读数，点击任意主刻度即可直接定位。",
    },
    {
      label: "无障碍原语",
      content: "基于 @base-ui/react/slider，完整支持方向键步进、Home/End 归端与清晰聚焦环。",
    },
    {
      label: "实时读数",
      content: "等宽数字配合单位后缀实时同步，拖动过程中不发生数字抖动。",
    },
  ],
};
