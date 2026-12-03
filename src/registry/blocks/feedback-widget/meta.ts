import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "feedback-widget",
  section: "blocks",
  code: "B.45",
  name: "反馈浮窗",
  summary: "角落里的小按钮长成反馈表单，发出后给确认并自己收起，失败保留内容可以重试。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "outcome",
      label: "演示结果",
      type: "select",
      options: [
        { value: "success", label: "发送成功" },
        { value: "failure", label: "发送失败" },
      ],
      defaultValue: "success",
    },
    {
      key: "position",
      label: "位置",
      type: "select",
      options: [
        { value: "bottom-right", label: "右下" },
        { value: "bottom-left", label: "左下" },
      ],
      defaultValue: "bottom-right",
    },
  ],
  specs: [
    {
      label: "从角落长出",
      content: "按钮和面板共用一个外壳，从所在角落长成表单，图标跟着外壳移到标题前；收起时内容先离场，外壳再缩回。",
    },
    {
      label: "发送、成功、失败",
      content: "发送中按钮换成转圈、面板不能关；成功时对勾画出、放提示音并自动收起；失败保留内容，输入框轻晃一次并给重试。",
    },
    {
      label: "心情与字数",
      content: "可选三档心情，左右键切换；快写满时字数变色，超出上限不让发。⌘ 回车发送，Esc 关闭，焦点回到按钮。",
    },
  ],
};
