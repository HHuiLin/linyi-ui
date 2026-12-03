import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "formatted-input",
  section: "ui",
  code: "U.40",
  name: "格式化输入",
  summary: "手机号、金额与卡号的边输边排版输入框，可选区号或币种前缀，回调同时给出原始值和展示值。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "mode",
      label: "格式",
      type: "select",
      options: [
        { value: "phone", label: "手机号" },
        { value: "currency", label: "金额" },
        { value: "card", label: "卡号" },
      ],
      defaultValue: "phone",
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
      label: "光标稳定",
      content: "按光标前的有效字符数恢复位置，中间插入或删除不会跳到末尾；退格遇到空格或逗号时删掉前一位数字。",
    },
    {
      label: "双值回调",
      content: "value 与 onValueChange 使用不含分隔符的原始值，第二个参数给出展示值，提交表单时不用再清洗。",
    },
    {
      label: "移动端键盘",
      content: "按格式设置 inputMode 与 autoComplete，手机上弹出数字键盘，并能自动填充手机号与卡号。",
    },
  ],
};
