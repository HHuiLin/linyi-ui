import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "onboarding-wizard",
  section: "blocks",
  code: "B.31",
  name: "多步引导向导",
  summary: "左侧步骤清单，右侧 3 到 4 步受控表单逐步切换，支持上一步、跳过、校验阻塞与完成回调。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "校验阻塞", content: "每一步可挂 validate，返回错误文字时停在当前步并用 role=alert 提示；返回 Promise 时按钮显示校验中。" },
    { label: "步骤清单", content: "已到达的步骤可从清单直接回看，可选步骤可跳过并标为已跳过；当前步与完成态都可受控。" },
    { label: "切换与焦点", content: "步骤内容按前进或后退方向轻微位移淡入，减弱动效时只淡入；切换后焦点移到新步骤标题。" },
  ],
};
