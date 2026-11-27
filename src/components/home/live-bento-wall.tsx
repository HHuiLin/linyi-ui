"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import {
  CATALOG_ITEMS,
  SECTION_META,
  getCatalogItem,
  type CatalogSection,
} from "@/data/catalog";
import { EASE_OUT } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { LazyStage } from "@/components/ui/lazy-stage";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview, preloadRoutePreviews } from "@/components/previews/preload-preview";

type WallFilter = "all" | CatalogSection;

interface BentoTileSpec {
  section: CatalogSection;
  slug: string;
  span: 2 | 3;
}

const WALL_TILES: Record<WallFilter, BentoTileSpec[]> = {
  all: [
    { section: "motion", slug: "before-after-slider", span: 3 },
    { section: "motion", slug: "sparkline-chart", span: 3 },
    { section: "motion", slug: "bookshelf", span: 3 },
    { section: "motion", slug: "download-button", span: 2 },
    { section: "motion", slug: "hold-to-confirm", span: 2 },
    { section: "motion", slug: "morphing-text", span: 2 },
    { section: "motion", slug: "sound-pad", span: 3 },
    { section: "motion", slug: "swipe-card-stack", span: 3 },
    { section: "blocks", slug: "beam-flow", span: 3 },
    { section: "blocks", slug: "dynamic-island", span: 2 },
    { section: "agents", slug: "prompt-input", span: 2 },
    { section: "motion", slug: "liquid-switch", span: 2 },
    { section: "oriental", slug: "cinnabar-seal", span: 3 },
    { section: "motion", slug: "liquid-glass-lens", span: 3 },
    { section: "blocks", slug: "project-folder", span: 3 },
  ],
  motion: [
    { section: "motion", slug: "sparkline-chart", span: 3 },
    { section: "motion", slug: "sound-pad", span: 3 },
    { section: "motion", slug: "swipe-card-stack", span: 3 },
    { section: "motion", slug: "download-button", span: 2 },
    { section: "motion", slug: "hold-to-confirm", span: 2 },
    { section: "motion", slug: "morphing-text", span: 2 },
  ],
  oriental: [
    { section: "oriental", slug: "cinnabar-seal", span: 3 },
    { section: "oriental", slug: "ru-kiln-surface", span: 3 },
    { section: "oriental", slug: "caisson-compass", span: 3 },
    { section: "oriental", slug: "ink-tones", span: 2 },
    { section: "oriental", slug: "ink-button", span: 2 },
    { section: "oriental", slug: "seal-badge", span: 2 },
  ],
  agents: [
    { section: "agents", slug: "voice-orb", span: 3 },
    { section: "agents", slug: "reasoning-tree", span: 3 },
    { section: "agents", slug: "approval-card", span: 3 },
    { section: "agents", slug: "prompt-input", span: 2 },
    { section: "agents", slug: "dot-matrix-loader", span: 2 },
    { section: "agents", slug: "model-selector", span: 2 },
  ],
  blocks: [
    { section: "blocks", slug: "beam-flow", span: 3 },
    { section: "blocks", slug: "project-folder", span: 3 },
    { section: "blocks", slug: "notification-stack", span: 3 },
    { section: "blocks", slug: "dynamic-island", span: 2 },
    { section: "blocks", slug: "otp-input", span: 2 },
    { section: "blocks", slug: "floating-action-bar", span: 2 },
  ],
  ui: [
    { section: "ui", slug: "button", span: 2 },
    { section: "ui", slug: "tabs", span: 2 },
    { section: "ui", slug: "slider", span: 2 },
    { section: "ui", slug: "dialog", span: 2 },
    { section: "ui", slug: "switch", span: 2 },
    { section: "ui", slug: "select", span: 2 },
  ],
};

const FILTER_LABELS: { id: WallFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "motion", label: SECTION_META.motion.label },
  { id: "oriental", label: SECTION_META.oriental.label },
  { id: "agents", label: SECTION_META.agents.label },
  { id: "blocks", label: SECTION_META.blocks.label },
  { id: "ui", label: SECTION_META.ui.label },
];

function BentoTileCard({ tile, eager }: { tile: BentoTileSpec; eager: boolean }) {
  const item = getCatalogItem(tile.section, tile.slug);
  if (!item) return null;

  const spanClass = tile.span === 3 ? "row-span-3" : "row-span-2";

  return (
    <article
      onMouseEnter={() => preloadPreview(tile.section, tile.slug)}
      className={`group/tile relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl ${spanClass}`}
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--line-subtle)",
      }}
    >
      {/* Top-left subtle New badge when applicable */}
      {item.isNew && (
        <span
          className="pointer-events-none absolute top-3 left-3 z-10 rounded-full px-2 py-0.5 font-mono-num text-[10px] font-medium uppercase leading-none"
          style={{
            background: "var(--accent-soft)",
            color: "var(--accent)",
            border: "1px solid var(--accent-border)",
          }}
        >
          New
        </span>
      )}

      {/* 首屏可见卡片直接挂载，折叠线以下按视口懒挂载 + contain: paint */}
      <LazyStage
        eager={eager}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4"
      >
        <div className="w-full h-full flex items-center justify-center">
          <CatalogPreview section={tile.section} slug={tile.slug} compact />
        </div>
      </LazyStage>

      {/* Hover-reveal bottom-left component pill — clean label only, zero arrows */}
      <Link
        href={`/components/${tile.section}/${tile.slug}`}
        onFocus={() => preloadPreview(tile.section, tile.slug)}
        onClick={() => playSound("tap", { volume: 0.45 })}
        className="absolute bottom-3 left-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] translate-y-1 items-center rounded-full px-2.5 py-1 text-xs font-medium opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/tile:translate-y-0 group-hover/tile:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
        style={{
          background: "color-mix(in oklab, var(--bg-surface) 92%, transparent)",
          border: "1px solid var(--line-strong)",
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
  const tiles = WALL_TILES[filter];
  const browseHref = filter === "all" ? "/components" : `/components/${filter}`;

  return (
    <section id="landing-wall" className="space-y-5">
      {/* Two-tone header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-tight max-w-2xl">
          <span>直接体验。</span>
          <span style={{ color: "var(--fg-secondary)" }}>
            每张卡片都是真实组件，支持直接点击、拖拽与音效反馈。
          </span>
        </h2>

        <Link
          href={browseHref}
          onMouseEnter={() => preloadRoutePreviews(browseHref)}
          onFocus={() => preloadRoutePreviews(browseHref)}
          className="ui-btn ui-btn-default h-8 px-3.5 text-xs self-start sm:self-auto flex-shrink-0"
        >
          <span>
            {filter === "all"
              ? `浏览全部 ${CATALOG_ITEMS.length} 个组件`
              : `查看全部${SECTION_META[filter].label}`}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Filter tab bar */}
      <div className="overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
        <SpringTabs
          layoutId="home-wall-filter"
          ariaLabel="筛选展示组件"
          size="sm"
          options={FILTER_LABELS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            count: WALL_TILES[tab.id].length,
          }))}
          value={filter}
          onChange={(next) => {
            playSound("tap", { volume: 0.4 });
            setFilter(next);
          }}
        />
      </div>

      {/* 3-Column Dense Bento Grid — immediate switch, non-blocking entry */}
      <motion.div
        key={filter}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={EASE_OUT}
        className="grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 [grid-auto-rows:7.5rem]"
      >
        {tiles.map((tile, idx) => (
          <BentoTileCard
            key={`${tile.section}-${tile.slug}`}
            tile={tile}
            eager={idx < 6}
          />
        ))}
      </motion.div>
    </section>
  );
}
