import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "mention-input",
  section: "ui",
  code: "U.44",
  name: "提及输入框",
  summary: "输入 @ 或 / 弹出候选的多行输入框，键盘上下挑选，提交时一并给出纯文本和提及实体。",
  tier: "free",
  since: "2026-12-01",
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
      ],
      defaultValue: "md",
    },
    { key: "withCommands", label: "斜杠指令", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "多个触发符",
      content: "triggers 可同时配置 @ 成员与 / 指令，各自一份候选；filter 与 renderItem 自定义匹配和行内容。",
    },
    {
      label: "中文输入法",
      content: "组字中的回车只确认候选字，不会选中提及或提交；判断同时看 isComposing 与 keyCode 229。",
    },
    {
      label: "焦点不离开输入框",
      content: "候选浮层以输入框为锚点且不抢焦点，通过 aria-activedescendant 指向当前项，读屏可以跟读。",
    },
  ],
};
