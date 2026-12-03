"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  SECTION_META,
  getItemBySlug,
  getItemsBySection,
  isNewItem,
  sortByNewest,
  type CatalogSection,
  type ItemTier,
} from "@/data/catalog";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { SpecimenCard } from "@/components/previews/specimen-card";
import { useApp } from "@/components/app-provider";

const VALID_SECTIONS = new Set<CatalogSection>(["ui", "motion", "oriental", "agents", "blocks"]);

const TIER_OPTIONS = [
  { id: "all" as const, label: "全部" },
  { id: "free" as const, label: "免费" },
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
    () => (tier === "all" ? sortByNewest(filtered).find((i) => isNewItem(i)) : undefined),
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
          <div className="font-mono-num text-[11px]" style={{ color: "var(--accent)" }}>
            新
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SpecimenCard
              className="h-[296px]"
              section={newItem.section}
              slug={newItem.slug}
              name={newItem.name}
              code={newItem.code}
              tier={newItem.tier}
              summary={newItem.summary}
              eager
              forcedTheme={theme}
            />
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
          {newItem
            ? `其余 ${meta.label} (${gridItems.length}) · 本区共 ${filtered.length} 个`
            : `全部 ${meta.label} (${filtered.length})`}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[282px]">
          {gridItems.map((item, idx) => (
            <SpecimenCard
              key={item.slug}
              section={item.section}
              slug={item.slug}
              name={item.name}
              code={item.code}
              tier={item.tier}
              summary={item.summary}
              eager={idx < eagerCount}
              forcedTheme={theme}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
