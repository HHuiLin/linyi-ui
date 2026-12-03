"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  CATALOG_ITEMS,
  getBuildDate,
  getCatalogItem,
  isNewItem,
  sortByNewest,
  type CatalogItem,
  type CatalogSection,
} from "@/data/catalog";
import { playSound } from "@/lib/sound";
import { LazyStage } from "@/components/ui/lazy-stage";
import { PreviewFit, previewStageWidth } from "@/components/ui/preview-fit";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview, preloadRoutePreviews } from "@/components/previews/preload-preview";

export type WallFilter = "all" | "hover" | "press" | "drag" | "type" | "loading" | "sound";

export const WALL_FILTERS = [
  { id: "all", label: "全部" },
  { id: "hover", label: "悬停" },
  { id: "press", label: "按压" },
  { id: "drag", label: "拖拽" },
  { id: "type", label: "输入" },
  { id: "loading", label: "加载" },
  { id: "sound", label: "音效" },
] as const;

export interface BentoTileSpec {
  section: CatalogSection;
  slug: string;
  /** 小控件用 240，其余按 460 桌面宽度排版后再缩小 */
  stageWidth: number;
  isNew: boolean;
}

/** 首页「全部」视图中置顶的最近上新数量（按 since 动态取最新） */
export const LATEST_TILE_COUNT = 6;
/** 首页「全部」视图总格数（3 列 × 4 行，无孤立尾格） */
export const WALL_TILE_COUNT = 12;

type TileRef = readonly [CatalogSection, string];

/** 置顶最新之后顺排的代表组件（与最新去重后补齐墙面） */
const CLASSIC_REFS: readonly TileRef[] = [
  ["motion", "before-after-slider"],
  ["motion", "sparkline-chart"],
  ["motion", "liquid-glass-lens"],
  ["agents", "prompt-input"],
  ["motion", "sound-pad"],
  ["agents", "dot-matrix-loader"],
  ["oriental", "ink-paper"],
  ["motion", "swipe-card-stack"],
  ["motion", "bookshelf"],
  ["motion", "refraction-dock"],
  ["motion", "anodized-metal-card"],
  ["agents", "voice-orb"],
];

/** 按交互方式分组的可玩组件（各组按 since 新到旧排序） */
const INTERACTION_REFS: Record<Exclude<WallFilter, "all">, readonly TileRef[]> = {
  hover: [
    ["motion", "card-dealer"],
    ["motion", "arrow-cta-button"],
    ["motion", "preview-rail"],
    ["motion", "sparkline-chart"],
    ["motion", "refraction-dock"],
    ["motion", "anodized-metal-card"],
    ["motion", "magnetic-button"],
    ["motion", "tilt-card"],
    ["motion", "avatar-group"],
  ],
  press: [
    ["motion", "overflow-actions"],
    ["motion", "bounce-sidebar"],
    ["motion", "expandable-control"],
    ["motion", "action-swap"],
    ["motion", "wave-reveal"],
    ["motion", "hold-to-confirm"],
    ["motion", "copy-button"],
    ["motion", "send-button"],
    ["motion", "liquid-switch"],
  ],
  drag: [
    ["motion", "swipeable-list"],
    ["motion", "cylinder-carousel"],
    ["motion", "before-after-slider"],
    ["motion", "wheel-picker"],
    ["motion", "sortable-stack"],
    ["motion", "swipe-card-stack"],
    ["motion", "liquid-glass-lens"],
    ["motion", "range-slider"],
    ["oriental", "ink-paper"],
  ],
  type: [
    ["agents", "prompt-input"],
    ["ui", "input-group"],
    ["ui", "mention-input"],
    ["ui", "tag-input"],
    ["ui", "password-input"],
    ["ui", "combobox"],
    ["ui", "number-field"],
    ["ui", "formatted-input"],
    ["ui", "color-picker"],
  ],
  loading: [
    ["motion", "qr-code"],
    ["motion", "shader-background"],
    ["agents", "dot-matrix-loader"],
    ["motion", "text-shimmer"],
    ["motion", "text-scramble"],
    ["oriental", "ink-ring"],
    ["ui", "spinner"],
    ["ui", "progress"],
    ["ui", "skeleton"],
  ],
  sound: [
    ["motion", "sound-pad"],
    ["motion", "download-button"],
    ["motion", "notification-bell"],
    ["agents", "voice-note"],
    ["agents", "voice-orb"],
    ["motion", "sparkline-chart"],
  ],
};

/** 能放进首页格子的：免费、不是整页区块、预览不超过卡片宽 */
function fitsTile(item: CatalogItem) {
  return item.tier === "free" && item.section !== "blocks" && previewStageWidth(item.slug, item) <= 460;
}

function toTileSpec(item: CatalogItem, items: CatalogItem[], today: string): BentoTileSpec {
  return {
    section: item.section,
    slug: item.slug,
    stageWidth: previewStageWidth(item.slug, item),
    isNew: isNewItem(item, items, today),
  };
}

/** 上线日最新的六个，置顶排在展示墙最前面 */
export function getLatestTiles(
  items: CatalogItem[] = CATALOG_ITEMS,
  today: string = getBuildDate(),
): BentoTileSpec[] {
  return sortByNewest(items.filter(fitsTile))
    .slice(0, LATEST_TILE_COUNT)
    .map((item) => toTileSpec(item, items, today));
}

/** 首页展示墙列表：全部视图把最新组件放在最前排，再顺排经典组件去重补齐；交互筛选同样按最新优先 */
export function getHomeWallTiles(
  filter: WallFilter = "all",
  items: CatalogItem[] = CATALOG_ITEMS,
  today: string = getBuildDate(),
): BentoTileSpec[] {
  const byKey = new Map(items.map((item) => [`${item.section}/${item.slug}`, item]));

  if (filter === "all") {
    const latest = getLatestTiles(items, today);
    const seen = new Set(latest.map((t) => `${t.section}/${t.slug}`));
    const extras: CatalogItem[] = [];

    for (const [section, slug] of CLASSIC_REFS) {
      if (latest.length + extras.length >= WALL_TILE_COUNT) break;
      const key = `${section}/${slug}`;
      if (seen.has(key)) continue;
      const item = byKey.get(key);
      if (!item || !fitsTile(item)) continue;
      seen.add(key);
      extras.push(item);
    }

    // 保证所有带「新」标的组件始终连续排在最前，绝不会出现在旧组件下面
    const extraSpecs = extras.map((item) => toTileSpec(item, items, today));
    const combined = [...latest, ...extraSpecs];
    const newTiles = combined.filter((t) => t.isNew);
    const regularTiles = combined.filter((t) => !t.isNew);
    return [...newTiles, ...regularTiles];
  }

  const matched: CatalogItem[] = [];
  for (const [section, slug] of INTERACTION_REFS[filter]) {
    const item = byKey.get(`${section}/${slug}`);
    if (item && fitsTile(item)) matched.push(item);
  }

  return sortByNewest(matched).map((item) => toTileSpec(item, items, today));
}

/** 算作「新」的个数，和目录页「新」标同一条规则 */
export function countNewItems(items: CatalogItem[] = CATALOG_ITEMS, today: string = getBuildDate()) {
  return items.filter((i) => isNewItem(i, items, today)).length;
}

function BentoTileCard({ tile, eager }: { tile: BentoTileSpec; eager: boolean }) {
  const item = getCatalogItem(tile.section, tile.slug);
  if (!item) return null;

  return (
    <article
      onMouseEnter={() => preloadPreview(tile.section, tile.slug)}
      className="group/tile relative flex h-[290px] sm:h-[310px] lg:h-[320px] min-h-0 flex-col overflow-hidden rounded-[20px] bg-[var(--bg-surface)]"
      style={{ border: "1px solid var(--line-subtle)" }}
    >
      {tile.isNew && (
        <span
          className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-none backdrop-blur-sm"
          style={{
            background: "color-mix(in oklab, var(--bg-surface) 78%, var(--accent-soft))",
            border: "1px solid var(--accent-border)",
            color: "var(--accent)",
          }}
        >
          新
        </span>
      )}

      <LazyStage eager={eager} className="relative min-h-0 flex-1">
        <PreviewFit interactive stageWidth={tile.stageWidth}>
          <CatalogPreview section={tile.section} slug={tile.slug} />
        </PreviewFit>
      </LazyStage>

      <Link
        href={`/components/${tile.section}/${tile.slug}`}
        onFocus={() => preloadPreview(tile.section, tile.slug)}
        onClick={() => playSound("tap", { volume: 0.45 })}
        className="absolute bottom-3 left-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] translate-y-1 items-center rounded-full px-2.5 py-1 text-xs font-medium opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/tile:translate-y-0 group-hover/tile:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
        style={{
          background: "color-mix(in oklab, var(--bg-surface) 92%, transparent)",
          border: "1px solid var(--line-subtle)",
          color: "var(--fg-primary)",
        }}
      >
        <span className="truncate">{item.name}</span>
      </Link>
    </article>
  );
}

export function LiveBentoWall() {
  const [filter, setFilter] = useState<WallFilter>("all");
  const tiles = useMemo(() => getHomeWallTiles(filter), [filter]);
  const newCount = countNewItems();

  return (
    <section id="landing-wall" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight">组件</h2>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/changelog"
            className="group/log inline-flex items-center gap-1 text-xs transition-colors hover:text-[var(--fg-primary)]"
            style={{ color: "var(--fg-muted)" }}
          >
            <span>{newCount > 0 ? `最近新增 ${newCount} 个` : "更新记录"}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover/log:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/components"
            onMouseEnter={() => preloadRoutePreviews("/components")}
            onFocus={() => preloadRoutePreviews("/components")}
            className="ui-btn ui-btn-default h-control-sm px-3.5 text-xs flex-shrink-0"
          >
            <span>全部 {CATALOG_ITEMS.length} 个</span>
          </Link>
        </div>
      </div>

      <SpringTabs
        layoutId="home-wall-filter"
        ariaLabel="按交互方式筛选组件"
        size="sm"
        options={WALL_FILTERS}
        value={filter}
        onChange={(next) => {
          playSound("tap", { volume: 0.4 });
          setFilter(next);
        }}
        className="max-w-full flex-wrap"
      />

      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        data-testid="home-wall-grid"
      >
        {tiles.map((tile, idx) => (
          <BentoTileCard key={`${tile.section}-${tile.slug}`} tile={tile} eager={idx < 6} />
        ))}
      </div>
    </section>
  );
}
