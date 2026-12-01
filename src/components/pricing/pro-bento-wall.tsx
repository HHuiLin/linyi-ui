"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATALOG_ITEMS, SECTION_META, type CatalogSection } from "@/data/catalog";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { SpecimenCard } from "@/components/previews/specimen-card";

const FEATURED_PRO_SLUGS = [
  "rubbing-reveal",
  "song-mist-hero",
  "tea-whisk-ripple",
  "liquid-glass-lens",
  "anodized-metal-card",
  "reasoning-tree",
  "artifact-split",
  "pricing-matrix",
];

type ProFilter = "all" | "oriental" | "motion" | "agents" | "blocks";

export interface ProBentoWallProps {
  mode?: "featured" | "all";
  heading?: string;
}

export function ProBentoWall({
  mode = "featured",
  heading = "Pro 组件预览",
}: ProBentoWallProps) {
  const [filter, setFilter] = useState<ProFilter>("all");

  const allProItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => item.tier === "pro"),
    []
  );

  const visibleItems = useMemo(() => {
    if (mode === "featured") {
      const picked = FEATURED_PRO_SLUGS.map((slug) =>
        allProItems.find((i) => i.slug === slug)
      ).filter((item): item is NonNullable<typeof item> => Boolean(item));
      return picked.length ? picked : allProItems.slice(0, 8);
    }
    if (filter === "all") return allProItems;
    return allProItems.filter((item) => item.section === filter);
  }, [allProItems, filter, mode]);

  const counts = useMemo(
    () => ({
      all: allProItems.length,
      oriental: allProItems.filter((i) => i.section === "oriental").length,
      motion: allProItems.filter((i) => i.section === "motion").length,
      agents: allProItems.filter((i) => i.section === "agents").length,
      blocks: allProItems.filter((i) => i.section === "blocks").length,
    }),
    [allProItems]
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>

        {mode === "all" ? (
          <div className="overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
            <SpringTabs
              layoutId="pro-showcase-filter"
              ariaLabel="筛选 Pro 组件"
              size="sm"
              options={[
                { id: "all" as ProFilter, label: "全部", count: counts.all },
                { id: "oriental" as ProFilter, label: SECTION_META.oriental.label, count: counts.oriental },
                { id: "motion" as ProFilter, label: SECTION_META.motion.label, count: counts.motion },
                { id: "agents" as ProFilter, label: SECTION_META.agents.label, count: counts.agents },
                { id: "blocks" as ProFilter, label: SECTION_META.blocks.label, count: counts.blocks },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </div>
        ) : (
          <Link href="/pro" className="ui-btn ui-btn-default px-4 h-control-md text-xs self-start sm:self-auto">
            <span>全部 {allProItems.length} 个 Pro</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 auto-rows-[268px]">
        {visibleItems.map((item, idx) => (
          <SpecimenCard
            key={`${item.section}-${item.slug}`}
            section={item.section}
            slug={item.slug}
            name={item.name}
            code={item.code}
            tier={item.tier}
            sectionLabel={SECTION_META[item.section as CatalogSection].label}
            titleAs="span"
            caption="meta"
            eager={idx < 4}
          />
        ))}
      </div>
    </section>
  );
}
