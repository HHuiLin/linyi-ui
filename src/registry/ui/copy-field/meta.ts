import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "copy-field",
  section: "ui",
  code: "U.42",
  name: "复制密钥条",
  summary: "展示密钥、令牌或命令行的只读条，可以脱敏显示，复制后短暂显示成功态再自动复位。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "variant",
      label: "表面",
      type: "select",
      options: [
        { value: "surface", label: "纸面" },
        { value: "well", label: "内凹" },
        { value: "ink", label: "墨底" },
      ],
      defaultValue: "surface",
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
    { key: "maskable", label: "脱敏切换", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "脱敏",
      content: "默认保留前后各 4 位，mask 可自定义规则；masked 可受控，切换按钮的读屏名称随状态改变。",
    },
    {
      label: "复制反馈",
      content: "复制成功后图标变为对勾并在 status 区域播报，resetDelay 后复位；卸载时清理定时器。",
    },
    {
      label: "兼容写法",
      content: "非安全上下文或剪贴板被拒时退回 textarea 复制，失败时提示手动选择，并通过 onCopy 回调结果。",
    },
  ],
};
