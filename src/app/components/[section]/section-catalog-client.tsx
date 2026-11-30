"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  SECTION_META,
  getItemBySlug,
  getItemsBySection,
  type CatalogSection,
  type ItemTier,
} from "@/data/catalog";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { ProBadge } from "@/components/ui/pro-badge";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview } from "@/components/previews/preload-preview";
import { LazyStage } from "@/components/ui/lazy-stage";
import { useApp } from "@/components/app-provider";

const VALID_SECTIONS = new Set<CatalogSection>(["ui", "motion", "oriental", "agents", "blocks"]);

const TIER_OPTIONS = [
  { id: "all" as const, label: "全部" },
  { id: "free" as const, label: "Free" },
  { id: "pro" as const, label: "Pro" },
] as const;

export function SectionCatalogClient({ rawSection }: { rawSection: string }) {
  const router = useRouter();
  const { theme } = useApp();

  const isSection = VALID_SECTIONS.has(rawSection as CatalogSection);

  useEffect(() => {
    if (!isSection) {
      const found = getItemBySlug(rawSection);
      if (found) router.replace(`/components/${found.section}/${found.slug}`);
      else router.replace("/components");
    }
  }, [isSection, rawSection, router]);

  const section: CatalogSection = isSection ? (rawSection as CatalogSection) : "motion";
  const meta = SECTION_META[section];

  const [tier, setTier] = useState<"all" | ItemTier>("all");

  const allItems = useMemo(() => getItemsBySection(section), [section]);
  const filtered = useMemo(() => {
    if (tier === "all") return allItems;
    return allItems.filter((item) => item.tier === tier);
  }, [allItems, tier]);

  const newItem = useMemo(
    () => (tier === "all" ? filtered.find((i) => i.isNew) : undefined),
    [filtered, tier]
  );
  const gridItems = useMemo(
    () => (newItem ? filtered.filter((i) => i.slug !== newItem.slug) : filtered),
    [filtered, newItem]
  );

  if (!isSection) return null;

  const eagerCount = newItem ? 4 : 6;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          {meta.label} · {allItems.length} 个组件
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{meta.title}</h1>

          <SpringTabs
            layoutId={`catalog-tier-${section}`}
            ariaLabel="权限筛选"
            size="sm"
            options={TIER_OPTIONS}
            value={tier}
            onChange={setTier}
          />
        </div>
      </div>

      {newItem && (
        <section className="space-y-3">
          <div className="font-mono-num text-[11px] tracking-wider uppercase" style={{ color: "var(--accent)" }}>
            NEW
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <article
              className="specimen-panel lift flex flex-col h-[296px]"
              onMouseEnter={() => preloadPreview(newItem.section, newItem.slug)}
            >
              <LazyStage
                eager
                className="inset-well flex-1 flex items-center justify-center overflow-hidden"
                style={{
                  color: "var(--fg-primary)",
                }}
              >
                <CatalogPreview
                  section={newItem.section}
                  slug={newItem.slug}
                  compact
                  forcedTheme={theme}
                />
              </LazyStage>

              <Link
                href={`/components/${newItem.section}/${newItem.slug}`}
                onFocus={() => preloadPreview(newItem.section, newItem.slug)}
                className="tactile-ghost mt-1.5 px-2.5 py-2 min-h-[length:var(--site-list-row)] rounded-[10px] flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold truncate">{newItem.name}</span>
                    {newItem.tier === "pro" ? (
                      <ProBadge />
                    ) : (
                      <span className="font-mono-num text-[10px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                        {newItem.code}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--fg-secondary)" }}>
                    {newItem.summary}
                  </p>
                </div>
              </Link>
            </article>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
          {newItem
            ? `其余 ${meta.label} (${gridItems.length}) · 本区共 ${filtered.length} 个`
            : `全部 ${meta.label} (${filtered.length})`}
        </div>

        <motion.div
          key={`${section}-${tier}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={EASE_OUT}
          className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[282px]"
        >
          {gridItems.map((item, idx) => (
            <article
              key={item.slug}
              className="specimen-panel lift flex flex-col"
              onMouseEnter={() => preloadPreview(item.section, item.slug)}
            >
              {/* 首屏前几张直接挂载，折叠线以下按视口懒挂载并隔离重绘 */}
              <LazyStage
                eager={idx < eagerCount}
                className="inset-well flex-1 flex items-center justify-center p-3 overflow-hidden"
                style={{
                  color: "var(--fg-primary)",
                }}
              >
                <CatalogPreview
                  section={item.section}
                  slug={item.slug}
                  compact
                  forcedTheme={theme}
                />
              </LazyStage>

              <Link
                href={`/components/${item.section}/${item.slug}`}
                onFocus={() => preloadPreview(item.section, item.slug)}
                className="tactile-ghost mt-1.5 px-2.5 py-2 min-h-[length:var(--site-list-row)] rounded-[10px] flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-semibold truncate">{item.name}</h3>
                    {item.tier === "pro" ? (
                      <ProBadge />
                    ) : (
                      <span className="font-mono-num text-[10px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                        {item.code}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--fg-secondary)" }}>
                    {item.summary}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
