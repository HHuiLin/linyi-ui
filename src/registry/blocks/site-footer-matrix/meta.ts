import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "site-footer-matrix",
  section: "blocks",
  code: "B.27",
  name: "多列页脚区块",
  summary: "品牌区、四列链接、邮件订阅表单、服务状态点与合规链接组成的多列页脚。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "订阅表单", content: "内置邮箱格式校验、提交态与错误提示，onSubscribe 返回 Promise 时自动管理状态，也可整体受控。" },
    { label: "链接分栏", content: "分栏、合规链接与社交入口全部由属性传入，onLinkClick 可接管路由或埋点，外链标注新窗口打开。" },
    { label: "多端适配", content: "按自身宽度从 2 列切到 4 列，输入框在窄屏使用 16px 字号，底部与左侧留出刘海和手势条安全区。" },
  ],
};
