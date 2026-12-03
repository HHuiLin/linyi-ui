import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "auth-card",
  section: "blocks",
  code: "B.15",
  name: "登录与注册面板",
  summary: "基于基础原语组合的受控登录/注册面板，支持异步提交、错误成功反馈与可配置 OAuth 入口。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["tabs", "input", "button"],
  specs: [
    { label: "原语组合与受控模式", content: "复用 Tabs、Input 与 Button 基础原语，支持外部受控切换登录/注册并透传提交载荷。" },
    { label: "异步加载与状态反馈", content: "支持外部 loading、error、success 与自定义 feedback，按语义播报校验与请求结果。" },
    { label: "可配置第三方登录", content: "通过 providers 数组与 onProviderClick 自定义 OAuth 按钮及图标，传空数组可隐藏。" },
  ],
};
