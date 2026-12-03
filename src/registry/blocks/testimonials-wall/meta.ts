import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "testimonials-wall",
  section: "blocks",
  code: "B.17",
  name: "用户反馈墙",
  summary: "按研发角色筛选的双栏真实反馈网格，保持克制单色卡片与清晰信息分隔。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: [],
  specs: [
    { label: "角色胶囊筛选", content: "支持按前端、独立开发与设计系统角色快速筛选反馈卡片。" },
    { label: "克制单色布局", content: "去除装饰星级与多余徽章，以正文与底部署名线建立阅读节奏。" },
    { label: "自适应双栏", content: "宽屏双列排布，移动端自动收拢为单列卡片。" },
  ],
};
