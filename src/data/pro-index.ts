/**
 * Pro 区块按用途分组。`/pro` 的区块索引和全部 Pro 卡片墙都按这份分组。
 * 这个文件不 import 任何东西：`scripts/verify-registry.ts` 直接读它，检查每个 Pro 区块恰好归一组。
 * 新加 Pro 区块时在这里归类，否则构建失败。
 */

export type ProGroupId =
  | "hero"
  | "feature"
  | "pricing"
  | "brand"
  | "dashboard"
  | "account"
  | "ai"
  | "oriental";

export interface ProGroup {
  id: ProGroupId;
  label: string;
  slugs: readonly string[];
}

export const PRO_GROUPS: readonly ProGroup[] = [
  {
    id: "hero",
    label: "首屏",
    slugs: ["hero-split", "hero-showcase-scroll", "hero-interactive-terminal", "oriental-exhibition-hero"],
  },
  {
    id: "feature",
    label: "特性与叙事",
    slugs: ["feature-bento", "feature-scroll-story", "beam-flow"],
  },
  {
    id: "pricing",
    label: "定价与转化",
    slugs: ["dual-pricing", "pricing-matrix", "roi-calculator", "comparison-table-block", "cta-ambient-banner"],
  },
  {
    id: "brand",
    label: "品牌与页脚",
    slugs: ["testimonials-wall", "logo-marquee-wall", "changelog-feed", "site-footer-matrix"],
  },
  {
    id: "dashboard",
    label: "数据看板",
    slugs: ["bento-metrics", "analytics-dashboard-block", "data-table", "dynamic-island"],
  },
  {
    id: "account",
    label: "账户与团队",
    slugs: [
      "auth-card",
      "settings-panel",
      "billing-subscription-block",
      "team-rbac-panel",
      "audit-log-timeline",
      "onboarding-wizard",
      "project-folder",
      "app-shell-sidebar",
    ],
  },
  {
    id: "ai",
    label: "AI 工作台",
    slugs: [
      "ai-workspace",
      "agent-chat-shell",
      "workflow-node-canvas",
      "eval-benchmark-matrix",
      "knowledge-base-manager",
      "voice-assistant-stage",
    ],
  },
  {
    id: "oriental",
    label: "东方展陈",
    slugs: ["artifact-collection-wall", "craft-process-timeline", "atelier-editorial-split"],
  },
];

export function findProGroup(slug: string): ProGroupId | undefined {
  return PRO_GROUPS.find((group) => group.slugs.includes(slug))?.id;
}
