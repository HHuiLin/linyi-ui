import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "image-generation",
  section: "agents",
  code: "A.29",
  name: "生图进度",
  summary: "画面从噪点慢慢清晰，排队、生成、细化一路看得见，可以取消，失败可以重试。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["class-variance-authority", "lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "outcome",
      label: "演示结果",
      type: "select",
      options: [
        { value: "success", label: "生成成功" },
        { value: "failure", label: "中途失败" },
      ],
      defaultValue: "success",
    },
    {
      key: "showSteps",
      label: "显示步数",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "从噪点到清晰",
      content: "画布画低分辨率颗粒，清晰度随进度上升；底下的图片从重度虚化、低饱和慢慢变清。完成时噪点淡出、虚化归零，画面从略大缩回原样。",
    },
    {
      label: "取消与重试",
      content: "生成中可以取消，画面停在取消那一刻并转灰，焦点移到「重新生成」。失败时画面压暗、写出原因，按「重试」后焦点留在画框上。",
    },
    {
      label: "不造假进度",
      content: "只有传了真实步数才出现进度条和步数，读屏每过四分之一播报一次。减弱动效时噪点只画一帧静止颗粒，完成时只淡入。",
    },
  ],
};
