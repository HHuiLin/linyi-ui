import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "otp-input",
  section: "blocks",
  code: "B.10",
  name: "验证码输入",
  summary: "6 位自动跳转等宽验证码格子，支持粘贴填充。",
  tier: "free",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "length",
      label: "位数",
      type: "select",
      options: [
        { value: "4", label: "4 位" },
        { value: "6", label: "6 位" },
      ],
      defaultValue: "6",
    },
    { key: "disabled", label: "禁用", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "焦点自动推进",
      content: "输入数字自动跳至下一格，支持 Backspace 逐格回退以及左右方向键精准定位。",
    },
    {
      label: "整段粘贴填充",
      content: "粘贴短信或邮件中的多位数字验证码时，自动提取纯数字并按序填入对应格子。",
    },
    {
      label: "按位滚入",
      content: "新数字从格子下方滚进来，原来的数字先向上离开。减弱动效时数字直接换上，不再发生位移。",
    },
  ],
};
