import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "security-section",
  section: "blocks",
  code: "B.61",
  name: "安全与信任分节",
  summary: "安全措施方格、近 90 天服务状态和白皮书下载入口；只写做法，不写具体认证名。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["uptime-bar"],
  specs: [
    { label: "措施方格", content: "加密、权限、留痕、备份等做法排成方格，窄屏一列、宽屏三列。" },
    { label: "服务状态", content: "组合 uptime-bar 显示近 90 天可用率，悬停或聚焦每一天能看到当天的说明。" },
    { label: "白皮书下载", content: "下载卡写文件类型和大小，链接带 download 属性；status 或 document 传 null 可以不显示。" },
  ],
};
