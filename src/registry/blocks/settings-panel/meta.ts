import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "settings-panel",
  section: "blocks",
  code: "B.16",
  name: "工作区设置区块",
  summary: "含左侧分类导航、液态开关、脱敏密钥复制与成员席位列表的后台设置区块。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "三类设置面板", content: "涵盖常规配置、私有访问密钥与团队成员席位三组高频后台场景。" },
    { label: "脱敏密钥复制", content: "访问密钥界面采用遮蔽显示，点击复制按钮输出完整 Token 并提示状态。" },
    { label: "无障碍开关行", content: "常规面板使用整行 button[role=switch] 与弹性液态开关配合。" },
  ],
};
