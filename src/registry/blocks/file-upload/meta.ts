import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "file-upload",
  section: "blocks",
  code: "B.09",
  name: "文件上传区",
  summary: "带拖拽状态反馈与模拟上传进度的文件槽。",
  tier: "free",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "拖拽与选择双通道",
      content: "支持原生文件拖拽悬停高亮、隐藏多选文件选择器及一键注入示例文件测试。",
    },
    {
      label: "队列进度反馈",
      content: "每条上传任务独立呈现体积换算、平滑进度条与完成徽章，并可随时中止移除。",
    },
    {
      label: "定时器安全清理",
      content: "在移除单项或组件卸载时统一清理所有进度计时器，避免内存泄漏与状态残留。",
    },
  ],
};
