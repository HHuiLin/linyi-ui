"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CATALOG_ITEMS, SECTION_META, type CatalogSection } from "@/data/catalog";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { ProBadge } from "@/components/ui/pro-badge";
import { CatalogPreview } from "@/components/previews/catalog-preview";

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
          <SpringTabs
            layoutId="pro-showcase-filter"
            ariaLabel="筛选 Pro 组件"
            size="sm"
            options={[
              { id: "all" as ProFilter, label: "全部", count: counts.all },
              { id: "oriental" as ProFilter, label: "东方雅集", count: counts.oriental },
              { id: "motion" as ProFilter, label: "组件", count: counts.motion },
              { id: "agents" as ProFilter, label: "AI 代理", count: counts.agents },
              { id: "blocks" as ProFilter, label: "区块", count: counts.blocks },
            ]}
            value={filter}
            onChange={setFilter}
          />
        ) : (
          <Link href="/pro" className="lg-btn lg-clear px-4 h-control-md text-xs self-start sm:self-auto">
            <span>全部 {allProItems.length} 个 Pro</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${mode}-${filter}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={EASE_OUT}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 auto-rows-[268px]"
        >
          {visibleItems.map((item) => {
            const sec = SECTION_META[item.section as CatalogSection];
            return (
              <article key={`${item.section}-${item.slug}`} className="specimen-panel flex flex-col">
                <div className="inset-well arch-grid flex-1 flex items-center justify-center p-3 overflow-hidden">
                  <CatalogPreview section={item.section} slug={item.slug} compact />
                </div>

                <Link
                  href={`/components/${item.section}/${item.slug}`}
                  className="mt-1.5 px-2.5 py-2 min-h-[54px] rounded-[10px] flex items-center justify-between gap-2.5 transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.04] group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold truncate">{item.name}</span>
                      <ProBadge />
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                      <span className="font-mono-num opacity-70">{item.code}</span>
                      <span>·</span>
                      <span className="truncate">{sec.label}</span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
                </Link>
              </article>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
