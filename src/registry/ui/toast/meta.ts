import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "toast",
  section: "ui",
  code: "U.34",
  name: "全局通知",
  summary: "基于 Base UI Toast 的命令式通知系统，支持堆叠展开、悬停暂停倒计时、滑动关闭与异步任务状态流转。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme", "sound"],
  params: [
    {
      key: "position",
      label: "停靠位置",
      type: "select",
      options: [
        { value: "bottom-right", label: "右下角" },
        { value: "bottom-center", label: "底部居中" },
        { value: "top-right", label: "右上角" },
        { value: "top-center", label: "顶部居中" },
      ],
      defaultValue: "bottom-right",
    },
    {
      key: "sound",
      label: "轻触音效",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    {
      label: "命令式调用接口",
      content: "提供 toast()、toast.success()、toast.error()、toast.warning()、toast.promise() 与 toast.dismiss()，可在组件外部任意处触发。",
    },
    {
      label: "堆叠与悬停暂停",
      content: "连续触发多条通知自动以景深层叠，悬停或聚焦视口时展开全部条目并自动暂停倒计时，支持滑动关闭。",
    },
    {
      label: "适用边界说明",
      content: "本原语用于全局应用级命令式通知与无障碍实时播报；若需页面局部嵌入的静态卡片式消息叠层演示，可使用 motion/toast-stack。",
    },
  ],
};
