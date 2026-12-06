/**
 * Pro 区块按用途分组。`/pro` 的区块索引和全部 Pro 卡片墙都按这份分组。
 * 这个文件不 import 任何东西：`scripts/verify-registry.ts` 直接读它，检查每个 Pro 区块恰好归一组。
 * 新加 Pro 区块时在这里归类，否则构建失败。
 */

export type ProGroupId =
  | "hero"
  | "navigation"
  | "feature"
  | "trust"
  | "pricing"
  | "dashboard"
  | "account"
  | "ai"
  | "oriental";

export interface ProGroup {
  id: ProGroupId;
  label: string;
  slugs: readonly string[];
  /** 隐藏后不出现在区块索引和卡片墙筛选里，区块仍算在「全部」中，构建校验照样检查归类 */
  hidden: boolean;
}

export const PRO_GROUPS: readonly ProGroup[] = [
  {
    id: "hero",
    label: "首屏",
    slugs: ["hero-split", "hero-showcase-scroll", "hero-interactive-terminal", "oriental-exhibition-hero"],
    hidden: false,
  },
  {
    id: "navigation",
    label: "导航与页脚",
    slugs: ["navbar-block", "site-footer-matrix"],
    hidden: false,
  },
  {
    id: "feature",
    label: "特性与叙事",
    slugs: ["feature-bento", "feature-scroll-story", "beam-flow", "changelog-feed", "steps-section", "integrations-section"],
    hidden: false,
  },
  {
    id: "trust",
    label: "信任与背书",
    slugs: ["testimonials-wall", "logo-marquee-wall", "stats-section", "team-section", "security-section"],
    hidden: false,
  },
  {
    id: "pricing",
    label: "定价与转化",
    slugs: ["dual-pricing", "pricing-matrix", "roi-calculator", "comparison-table-block", "cta-ambient-banner", "faq-section", "newsletter-section", "contact-section"],
    hidden: false,
  },
  {
    id: "dashboard",
    label: "数据看板",
    slugs: ["bento-metrics", "analytics-dashboard-block", "data-table", "dynamic-island"],
    hidden: false,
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
    hidden: false,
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
    hidden: false,
  },
  {
    id: "oriental",
    label: "东方展陈",
    slugs: ["artifact-collection-wall", "craft-process-timeline", "atelier-editorial-split"],
    hidden: false,
  },
];

export function findProGroup(slug: string): ProGroupId | undefined {
  return PRO_GROUPS.find((group) => group.slugs.includes(slug))?.id;
}

/** 索引和筛选里要列出来的分组 */
export function visibleProGroups(groups: readonly ProGroup[] = PRO_GROUPS): readonly ProGroup[] {
  return groups.filter((group) => !group.hidden);
}
