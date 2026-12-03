import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "password-input",
  section: "ui",
  code: "U.39",
  name: "密码强度输入",
  summary: "带显隐切换的密码框，按自定义规则计算四档强度，并逐条列出还没满足的要求。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "lucide-react"],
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
    { key: "showStrength", label: "强度条", type: "toggle", defaultValue: true },
    { key: "showChecklist", label: "规则清单", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "自定义规则",
      content: "rules 传入 { id, label, test } 数组，通过条数换算为弱、一般、较强、强四档，文字可替换。",
    },
    {
      label: "强度条",
      content: "四段强度条只改 scaleX，不改宽度；强度文字放在 aria-live 区域，读屏会播报变化。",
    },
    {
      label: "显隐与受控",
      content: "显隐按钮的读屏名称随状态切换；value 与 visible 都可受控，onValueChange 同时给出强度。",
    },
  ],
};
