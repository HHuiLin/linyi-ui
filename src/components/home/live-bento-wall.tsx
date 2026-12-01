"use client";

import Link from "next/link";
import {
  CATALOG_ITEMS,
  getCatalogItem,
  type CatalogSection,
} from "@/data/catalog";
import { playSound } from "@/lib/sound";
import { LazyStage } from "@/components/ui/lazy-stage";
import { PreviewFit } from "@/components/ui/preview-fit";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview, preloadRoutePreviews } from "@/components/previews/preload-preview";

interface BentoTileSpec {
  section: CatalogSection;
  slug: string;
  className: string;
  /** 小控件用 240，其余按 460 桌面宽度排版后再缩小 */
  stageWidth: number;
}

const TILES: BentoTileSpec[] = [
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
    slug: "bookshelf",
    className: "min-h-[220px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "motion",
    slug: "sound-pad",
    className: "min-h-[220px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "oriental",
    slug: "cinnabar-seal",
    className: "min-h-[220px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 240,
  },
  {
    section: "motion",
    slug: "download-button",
    className: "min-h-[148px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 240,
  },
  {
    section: "motion",
    slug: "hold-to-confirm",
    className: "min-h-[148px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 240,
  },
  {
    section: "motion",
    slug: "liquid-switch",
    className: "min-h-[148px] lg:col-span-2 lg:row-span-2 lg:min-h-0",
    stageWidth: 240,
  },
  {
    section: "motion",
    slug: "liquid-glass-lens",
    className: "min-h-[240px] sm:col-span-2 lg:col-span-6 lg:row-span-3 lg:min-h-0",
    stageWidth: 460,
  },
  {
    section: "agents",
    slug: "prompt-input",
    className: "min-h-[148px] sm:col-span-2 lg:col-span-6 lg:row-span-2 lg:min-h-0",
    stageWidth: 460,
  },
];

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

export function LiveBentoWall() {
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-6 lg:[grid-auto-rows:7.5rem]">
        {TILES.map((tile, idx) => (
          <BentoTileCard
            key={`${tile.section}-${tile.slug}`}
            tile={tile}
            eager={idx < 4}
          />
        ))}
      </div>
    </section>
  );
}
