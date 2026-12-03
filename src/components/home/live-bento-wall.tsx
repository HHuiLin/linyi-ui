"use client";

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
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview, preloadRoutePreviews } from "@/components/previews/preload-preview";

interface BentoTileSpec {
  section: CatalogSection;
  slug: string;
  className: string;
  /** 小控件用 240，其余按 460 桌面宽度排版后再缩小 */
  stageWidth: number;
}

/** 前排门面：固定四格，不随上新变 */
const FRONT_TILES: BentoTileSpec[] = [
  {
    section: "motion",
    slug: "before-after-slider",
    className: "min-h-[280px] lg:col-span-3 lg:row-span-3 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "motion",
    slug: "sparkline-chart",
    className: "min-h-[280px] lg:col-span-3 lg:row-span-3 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "motion",
    slug: "liquid-glass-lens",
    className: "min-h-[240px] lg:col-span-3 lg:row-span-2 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "agents",
    slug: "prompt-input",
    className: "min-h-[180px] lg:col-span-3 lg:row-span-2 lg:min-h-0",
    stageWidth: 460,
  },
];

export const LATEST_TILE_COUNT = 6;
const LATEST_TILE_CLASS = "min-h-[220px] lg:col-span-2 lg:row-span-2 lg:min-h-0";

/** 能放进首页格子的：免费、不是整页区块、预览不超过卡片宽 */
function fitsTile(item: CatalogItem) {
  return item.tier === "free" && item.section !== "blocks" && previewStageWidth(item.slug, item) <= 460;
}

/** 后排：上线日最新的六个，跳过前排已有的 */
export function getLatestTiles(items: CatalogItem[] = CATALOG_ITEMS): BentoTileSpec[] {
  const front = new Set(FRONT_TILES.map((t) => `${t.section}/${t.slug}`));
  return sortByNewest(items.filter((i) => fitsTile(i) && !front.has(`${i.section}/${i.slug}`)))
    .slice(0, LATEST_TILE_COUNT)
    .map((item) => ({
      section: item.section,
      slug: item.slug,
      className: LATEST_TILE_CLASS,
      stageWidth: previewStageWidth(item.slug, item),
    }));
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
      className={`group/tile relative flex h-full min-h-0 flex-col overflow-hidden rounded-[20px] bg-[var(--bg-surface)] ${tile.className}`}
    >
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

const GRID_CLASS =
  "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-6 lg:[grid-auto-rows:7.5rem]";

export function LiveBentoWall() {
  const latest = getLatestTiles();
  const newCount = countNewItems();

  return (
    <section id="landing-wall" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight">
          组件
        </h2>
        <Link
          href="/components"
          onMouseEnter={() => preloadRoutePreviews("/components")}
          onFocus={() => preloadRoutePreviews("/components")}
          className="ui-btn ui-btn-default h-control-sm px-3.5 text-xs flex-shrink-0"
        >
          <span>全部 {CATALOG_ITEMS.length} 个</span>
        </Link>
      </div>

      <div className={GRID_CLASS}>
        {FRONT_TILES.map((tile, idx) => (
          <BentoTileCard key={`${tile.section}-${tile.slug}`} tile={tile} eager={idx < 4} />
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 pt-3">
        <h3 className="text-sm font-medium" style={{ color: "var(--fg-secondary)" }}>
          最近上线
        </h3>
        <Link
          href="/changelog"
          className="group/log inline-flex items-center gap-1 text-xs transition-colors hover:text-[var(--fg-primary)]"
          style={{ color: "var(--fg-muted)" }}
        >
          <span>{newCount > 0 ? `最近新增 ${newCount} 个` : "更新记录"}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/log:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      <div className={GRID_CLASS} data-testid="latest-tiles">
        {latest.map((tile) => (
          <BentoTileCard key={`${tile.section}-${tile.slug}`} tile={tile} eager={false} />
        ))}
      </div>
    </section>
  );
}
