"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Search, X } from "lucide-react";
import {
  CATALOG_ITEMS,
  SECTION_META,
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

type SectionFilter = "all" | CatalogSection;

const SECTION_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

const TIER_OPTIONS = [
  { id: "all" as const, label: "全部" },
  { id: "free" as const, label: "Free" },
  { id: "pro" as const, label: "Pro" },
] as const;

export function AllComponentsClient() {
  const { theme } = useApp();
  const [section, setSection] = useState<SectionFilter>("all");
  const [tier, setTier] = useState<"all" | ItemTier>("all");
  const [query, setQuery] = useState("");

  const sectionCounts = useMemo(() => {
    const counts: Record<SectionFilter, number> = {
      all: CATALOG_ITEMS.length,
      ui: 0,
      motion: 0,
      oriental: 0,
      agents: 0,
      blocks: 0,
    };
    for (const item of CATALOG_ITEMS) {
      counts[item.section] += 1;
    }
    return counts;
  }, []);

  const sectionOptions = useMemo(
    () => [
      { id: "all" as SectionFilter, label: "全部", count: sectionCounts.all },
      ...SECTION_ORDER.map((sec) => ({
        id: sec as SectionFilter,
        label: SECTION_META[sec].label,
        count: sectionCounts[sec],
      })),
    ],
    [sectionCounts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (section !== "all" && item.section !== section) return false;
      if (tier !== "all" && item.tier !== tier) return false;
      if (!q) return true;
      const secMeta = SECTION_META[item.section];
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        secMeta.label.toLowerCase().includes(q)
      );
    });
  }, [section, tier, query]);

  const freeCount = useMemo(
    () => CATALOG_ITEMS.filter((i) => i.tier === "free").length,
    []
  );
  const proCount = CATALOG_ITEMS.length - freeCount;

  return (
    <div className="space-y-7">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          全量目录 · {CATALOG_ITEMS.length} 个组件（{freeCount} Free / {proCount} Pro）
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">全部组件</h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
              覆盖基础交互原语、动效组件、东方雅集器物材质、AI 代理与业务区块，所有卡片均支持实时交互。
            </p>
          </div>

          <SpringTabs
            layoutId="all-catalog-tier"
            ariaLabel="权限筛选"
            size="sm"
            options={TIER_OPTIONS}
            value={tier}
            onChange={setTier}
          />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="overflow-x-auto no-scrollbar -mx-1 px-1 pb-0.5">
            <SpringTabs
              layoutId="all-catalog-section"
              ariaLabel="按分区筛选组件"
              size="sm"
              options={sectionOptions}
              value={section}
              onChange={setSection}
            />
          </div>

          <div
            className="relative flex items-center h-control-md w-full lg:w-64 rounded-full px-3 gap-2 flex-shrink-0"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--line-strong)",
            }}
          >
            <Search className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--fg-muted)" }} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="按名称、用途或编号筛选..."
              aria-label="筛选组件"
              className="flex-1 min-w-0 bg-transparent text-base sm:text-xs outline-none focus-visible:outline-none"
              style={{ color: "var(--fg-primary)" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="清空筛选"
                className="w-5 h-5 rounded-full inline-flex items-center justify-center cursor-pointer hover:text-[var(--fg-primary)]"
                style={{ color: "var(--fg-muted)" }}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
          当前显示 {filtered.length} / {CATALOG_ITEMS.length} 个组件
        </div>

        {filtered.length === 0 ? (
          <div className="specimen-panel p-10 text-center space-y-3">
            <p className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              未找到符合条件的组件，可尝试清空关键词或切换分区。
            </p>
            <button
              type="button"
              onClick={() => {
                setSection("all");
                setTier("all");
                setQuery("");
              }}
              className="ui-btn ui-btn-default h-8 px-3.5 text-xs"
            >
              <span>重置筛选</span>
            </button>
          </div>
        ) : (
          <motion.div
            key={`${section}-${tier}-${query ? "q" : "all"}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={EASE_OUT}
            className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[282px]"
          >
            {filtered.map((item, idx) => {
              const secMeta = SECTION_META[item.section];
              return (
                <article
                  key={`${item.section}-${item.slug}`}
                  onMouseEnter={() => preloadPreview(item.section, item.slug)}
                  className="specimen-panel lift flex flex-col"
                >
                  <LazyStage
                    eager={idx < 6}
                    className="inset-well flex-1 flex items-center justify-center p-3 overflow-hidden"
                    style={{ color: "var(--fg-primary)" }}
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
                        <span className="text-[10px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                          {secMeta.label}
                        </span>
                      </div>
                      <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--fg-secondary)" }}>
                        {item.summary}
                      </p>
                    </div>
                  </Link>
                </article>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
}
