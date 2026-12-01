import type { ItemTier } from "@/data/catalog";

export interface PageItem {
  slug: PageSlug;
  code: string;
  name: string;
  summary: string;
  /** 页面里用到的注册表条目，详情页据此列出安装清单 */
  blockSlugs: string[];
  tier: ItemTier;
  includedIn: string[];
}

export type PageSlug =
  | "saas-landing-page"
  | "pricing-page"
  | "auth-flow-page"
  | "workspace-settings-page"
  | "docs-changelog-page"
  | "oriental-brand-page";

const LICENSE = ["Pro 区块与整页", "Pro 全量含模板"];

export const PAGES: readonly PageItem[] = [
  {
    slug: "saas-landing-page",
    code: "P.01",
    name: "SaaS 产品着陆页",
    summary: "视差首屏、标识带、特性叙事、方案对比、双栏定价、文末横幅和页脚排成一页。",
    blockSlugs: [
      "hero-showcase-scroll",
      "logo-marquee-wall",
      "feature-scroll-story",
      "comparison-table-block",
      "dual-pricing",
      "cta-ambient-banner",
      "site-footer-matrix",
    ],
    tier: "pro",
    includedIn: LICENSE,
  },
  {
    slug: "pricing-page",
    code: "P.02",
    name: "商业定价与授权页",
    summary: "周期与席位在方案矩阵里切换，下面是能力对比、常见问题和文末横幅。",
    blockSlugs: ["pricing-matrix", "comparison-table-block", "accordion", "cta-ambient-banner"],
    tier: "pro",
    includedIn: LICENSE,
  },
  {
    slug: "auth-flow-page",
    code: "P.03",
    name: "全流程认证页",
    summary: "左侧是产品名，右侧在登录、注册、验证码和重置密码之间切换。",
    blockSlugs: ["otp-input", "password-input", "input", "button"],
    tier: "pro",
    includedIn: LICENSE,
  },
  {
    slug: "workspace-settings-page",
    code: "P.04",
    name: "工作区设置中心",
    summary: "侧栏在常规设置、成员权限、账单和审计之间切换。",
    blockSlugs: ["settings-panel", "team-rbac-panel", "billing-subscription-block", "audit-log-timeline"],
    tier: "pro",
    includedIn: LICENSE,
  },
  {
    slug: "docs-changelog-page",
    code: "P.05",
    name: "文档与发版中心",
    summary: "左侧文档树切换正文和代码，右侧是本页目录，页底是发版记录。",
    blockSlugs: ["tree-view", "code-block", "changelog-feed"],
    tier: "pro",
    includedIn: LICENSE,
  },
  {
    slug: "oriental-brand-page",
    code: "P.06",
    name: "东方器物品牌专题页",
    summary: "山水开场、工序、器物墙、多宝格和品牌对页按展陈顺序排在同一页。",
    blockSlugs: [
      "oriental-exhibition-hero",
      "craft-process-timeline",
      "artifact-collection-wall",
      "duobaoge-bento",
      "atelier-editorial-split",
    ],
    tier: "pro",
    includedIn: LICENSE,
  },
];

export function getPageBySlug(slug: string): PageItem | undefined {
  return PAGES.find((page) => page.slug === slug);
}
