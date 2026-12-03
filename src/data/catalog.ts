import { REGISTRY_ITEMS } from "@/generated/registry-items";
import type { GeneratedRegistrySource } from "@/generated/registry-sources";

export type CatalogSection = "ui" | "motion" | "oriental" | "agents" | "blocks";
export type ItemTier = "free" | "pro";
export type BlockCategory = "marketing" | "saas" | "ai" | "oriental";
export type PreviewStageWidth = "narrow" | "card" | "wide";

export interface ParamDef {
  key: string;
  label: string;
  type: "range" | "select" | "toggle";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; label: string }[];
  defaultValue: number | string | boolean;
}

export interface SpecCard {
  label: string;
  content: string;
}

export interface CatalogItem {
  slug: string;
  registryName?: string;
  section: CatalogSection;
  code: string;
  name: string;
  summary: string;
  tier: ItemTier;
  blockCategory?: BlockCategory;
  stageWidth?: PreviewStageWidth;
  /** 上线日期，形如 2026-12-03。「新」和首页后排、更新记录都按它算 */
  since: string;
  featuredHome?: boolean;
  dependencies?: string[];
  registryDependencies?: string[];
  params?: ParamDef[];
  specs?: [SpecCard, SpecCard, SpecCard];
}

export const SECTION_META: Record<
  CatalogSection,
  { id: CatalogSection; label: string; shortLabel: string; title: string; href: string }
> = {
  ui: {
    id: "ui",
    label: "基础原语",
    shortLabel: "基础",
    title: "基础交互原语",
    href: "/components/ui",
  },
  motion: {
    id: "motion",
    label: "动效组件",
    shortLabel: "动效",
    title: "动效组件",
    href: "/components/motion",
  },
  oriental: {
    id: "oriental",
    label: "东方雅集",
    shortLabel: "雅集",
    title: "历代东方材质与器物组件",
    href: "/components/oriental",
  },
  agents: {
    id: "agents",
    label: "AI 代理",
    shortLabel: "代理",
    title: "AI 代理交互组件",
    href: "/components/agents",
  },
  blocks: {
    id: "blocks",
    label: "业务区块",
    shortLabel: "区块",
    title: "整页与复合区块",
    href: "/components/blocks",
  },
};

/** 图表、音效这两个专题的名称和条目只在这里定义。 */
export const CHART_COLLECTION = {
  label: "图表",
  href: "/charts",
  refs: [
    { section: "motion" as const, slug: "sparkline-chart" },
    { section: "motion" as const, slug: "bar-chart" },
    { section: "motion" as const, slug: "area-chart" },
    { section: "motion" as const, slug: "donut-chart" },
    { section: "motion" as const, slug: "funnel-chart" },
    { section: "motion" as const, slug: "line-chart" },
    { section: "motion" as const, slug: "sankey-chart" },
    { section: "motion" as const, slug: "treemap-chart" },
    { section: "motion" as const, slug: "heat-calendar" },
    { section: "motion" as const, slug: "returns-calendar" },
    { section: "motion" as const, slug: "bump-chart" },
    { section: "motion" as const, slug: "composition-chart" },
    { section: "motion" as const, slug: "uptime-bar" },
    { section: "motion" as const, slug: "candlestick-chart" },
    { section: "motion" as const, slug: "order-book" },
    { section: "motion" as const, slug: "depth-heatmap" },
    { section: "motion" as const, slug: "volume-profile" },
    { section: "motion" as const, slug: "target-fan-chart" },
    { section: "blocks" as const, slug: "bento-metrics" },
  ],
};

export const SOUND_COLLECTION = {
  label: "交互音效",
  href: "/sounds",
};

export const CATALOG_ITEMS: CatalogItem[] = REGISTRY_ITEMS;

/** 「新」只看最近一个上线日（一天常会上好几个阶段，两天会让新组件超过全库四分之一），且距构建日不超过这么多天 */
export const NEW_RELEASE_DAYS = 1;
export const NEW_WINDOW_DAYS = 30;

/** 构建日。静态导出时由 next.config 写入，测试和开发时取当天 */
export function getBuildDate(): string {
  return process.env.NEXT_PUBLIC_BUILD_DATE || new Date().toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** 全部上线日，新的在前 */
export function getReleaseDates(items: CatalogItem[] = CATALOG_ITEMS): string[] {
  return [...new Set(items.map((i) => i.since))].sort((a, b) => (a < b ? 1 : -1));
}

export function isNewItem(
  item: CatalogItem,
  items: CatalogItem[] = CATALOG_ITEMS,
  today: string = getBuildDate()
): boolean {
  const recent = getReleaseDates(items).slice(0, NEW_RELEASE_DAYS);
  if (!recent.includes(item.since)) return false;
  const age = daysBetween(item.since, today);
  return age >= 0 && age <= NEW_WINDOW_DAYS;
}

function codeNumber(code: string): number {
  const match = code.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

/** 按上线日新到旧排；同一天里编号大的（后做的）在前 */
export function sortByNewest(items: CatalogItem[]): CatalogItem[] {
  return [...items].sort((a, b) => {
    if (a.since !== b.since) return a.since < b.since ? 1 : -1;
    return codeNumber(b.code) - codeNumber(a.code);
  });
}

export function getItemsBySection(section: CatalogSection): CatalogItem[] {
  return CATALOG_ITEMS.filter((i) => i.section === section);
}

export function getHomeFeaturedBySection(section: CatalogSection): CatalogItem[] {
  return CATALOG_ITEMS.filter((i) => i.section === section && i.featuredHome).slice(0, 8);
}

export function getCatalogItem(section: string, slug: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((i) => i.section === section && i.slug === slug);
}

export function getItemBySlug(slug: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((i) => i.slug === slug);
}

export function getDefaultParams(item: CatalogItem): Record<string, number | string | boolean> {
  const out: Record<string, number | string | boolean> = {};
  for (const p of item.params ?? []) {
    out[p.key] = p.defaultValue;
  }
  return out;
}

export function getCliCommand(
  item: CatalogItem,
  pm: "bun" | "npm" | "pnpm" | "yarn" = "bun",
  mode: "namespace" | "url" = "namespace"
): string {
  const name = item.registryName ?? item.slug;
  const target = mode === "url" ? `https://linyiui.cn/r/${name}.json` : `@linyi-ui/${name}`;
  if (pm === "bun") return `bunx --bun shadcn@latest add ${target}`;
  if (pm === "pnpm") return `pnpm dlx shadcn@latest add ${target}`;
  if (pm === "yarn") return `yarn dlx shadcn@latest add ${target}`;
  return `npx shadcn@latest add ${target}`;
}

/** Pro 组件的私有源配置。公开站点不提供可直接安装的源码直链。 */
export const PRO_REGISTRY_COMPONENTS_JSON = `{
  "registries": {
    "@linyi-ui-pro": "\${LINYI_PRO_REGISTRY_URL}/{name}.json"
  }
}`;

export const PRO_REGISTRY_HINT =
  "Pro 组件的完整实现不在公开清单里。在 components.json 注册 @linyi-ui-pro，并把授权令牌写入环境变量 LINYI_PRO_TOKEN。";

export function generateParameterizedExample(
  item: CatalogItem,
  values: Record<string, number | string | boolean>,
  api?: { primary: string | null }
): string {
  const componentName =
    api?.primary ||
    item.slug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
  const props = Object.entries(values).map(([key, value]) => {
    if (typeof value === "string") return `      ${key}="${value.replace(/"/g, "&quot;")}"`;
    return `      ${key}={${String(value)}}`;
  });
  const propBlock = props.length ? `\n${props.join("\n")}\n    ` : " ";
  return `import { ${componentName} } from "@/components/linyi/${item.registryName ?? item.slug}";

export function Example() {
  return (
    <${componentName}${propBlock}/>
  );
}`;
}

export function generateItemCode(
  item: CatalogItem,
  values: Record<string, number | string | boolean>,
  view: "component" | "demo" = "component",
  registrySource?: GeneratedRegistrySource
): string {
  if (registrySource) {
    return view === "demo" ? registrySource.demoCode : registrySource.componentCode;
  }

  const pascal = item.slug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");

  const entries = Object.entries(values);
  const propsLines = entries.length
    ? entries
        .map(([k, v]) =>
          typeof v === "string" ? `      ${k}="${v}"` : `      ${k}={${String(v)}}`
        )
        .join("\n")
    : `      className="w-full"`;

  return `import { ${pascal} } from "@/components/linyi/${item.registryName ?? item.slug}";

export function Example() {
  return (
    <${pascal}
${propsLines}
    />
  );
}`;
}

export function generateItemPrompt(
  item: CatalogItem,
  values: Record<string, number | string | boolean>
): string {
  const paramSummary = Object.entries(values)
    .map(([k, v]) => `${k}=${String(v)}`)
    .join("、");

  return `按照 Linyi UI 规范生成「${item.name}」（${item.code}）：
- 功能定位：${item.summary}
- 色彩体系：东方素宣 #EFECE4 / 端砚黑漆 #12110F，1px 发丝描边，单一强调色朱砂印泥 #C23B26（暗色 #DA523B）
- 按钮与交互：默认按钮采用 1px 细描边平面触感与克制按压微收缩（scale(0.975)），薄液态玻璃与 1px 边框流光仅用于每页 1–2 处核心主操作按钮
- 当前参数：${paramSummary || "默认配置"}
- 文案规范：使用自然、平实的中文表达，不添加冗余标语与次要装饰文本。`;
}

export function getItemSpecs(item: CatalogItem): [SpecCard, SpecCard, SpecCard] {
  if (item.specs) return item.specs;
  return [
    { label: "设计目标", content: item.summary },
    { label: "结构参数", content: "外容器 20px 圆角与 1px 描边，内嵌槽 12px 同心圆角；默认按钮采用 1px 细描边平面触感，薄液态玻璃仅用于主操作按钮。" },
    { label: "验收标准", content: "浅/深主题对比清晰、键盘与指针交互完整、无多余辅助说明文字。" },
  ];
}
