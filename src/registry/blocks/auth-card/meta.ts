import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "auth-card",
  section: "blocks",
  code: "B.15",
  name: "登录与注册面板",
  summary: "集成登录/注册弹簧切换、表单校验反馈与第三方 OAuth 入口的认证区块。",
  tier: "pro",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "双态切换", content: "顶部弹簧分段控件在登录与注册之间切换，自动重置提示状态。" },
    { label: "即时校验反馈", content: "提交时校验邮箱格式与密码长度，在内嵌提示槽中给出平实反馈。" },
    { label: "第三方登录入口", content: "底部分割线下方提供 GitHub 与 Google 液态玻璃快捷按钮。" },
  ],
};
