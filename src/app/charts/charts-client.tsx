"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  SECTION_META,
  getCatalogItem,
  type CatalogItem,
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

const CHART_REFS: { section: CatalogSection; slug: string }[] = [
  { section: "motion", slug: "sparkline-chart" },
  { section: "motion", slug: "bar-chart" },
  { section: "motion", slug: "area-chart" },
  { section: "motion", slug: "donut-chart" },
  { section: "blocks", slug: "bento-metrics" },
];

const CHART_TOKENS = [
  { name: "--chart-1", className: "bg-chart-1" },
  { name: "--chart-2", className: "bg-chart-2" },
  { name: "--chart-3", className: "bg-chart-3" },
  { name: "--chart-4", className: "bg-chart-4" },
  { name: "--chart-5", className: "bg-chart-5" },
  { name: "--chart-6", className: "bg-chart-6" },
  { name: "--chart-7", className: "bg-chart-7" },
  { name: "--chart-8", className: "bg-chart-8" },
] as const;

const TIER_OPTIONS = [
  { id: "all" as const, label: "全部" },
  { id: "free" as const, label: "Free" },
  { id: "pro" as const, label: "Pro" },
] as const;

export function ChartsClient() {
  const { theme } = useApp();
  const [tier, setTier] = useState<"all" | ItemTier>("all");

  const chartItems = useMemo<CatalogItem[]>(() => {
    return CHART_REFS.map((ref) => getCatalogItem(ref.section, ref.slug)).filter(
      (item): item is CatalogItem => Boolean(item)
    );
  }, []);

  const filtered = useMemo(() => {
    if (tier === "all") return chartItems;
    return chartItems.filter((item) => item.tier === tier);
  }, [chartItems, tier]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          数据图表 · {chartItems.length} 个可视化与指标组件
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">数据可视化与图表</h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
              全部消费 8 色低饱和语义调色盘（--chart-1 至 --chart-8），自动适配东方素宣、端砚黑漆与中性浅深四套预设，支持等宽数值与触屏点按读数。
            </p>
          </div>

          <SpringTabs
            layoutId="charts-tier-filter"
            ariaLabel="图表权限筛选"
            size="sm"
            options={TIER_OPTIONS}
            value={tier}
            onChange={setTier}
          />
        </div>

        {/* 8-Color Calibrated Chart Palette Strip */}
        <div
          className="specimen-panel p-3 flex flex-wrap items-center justify-between gap-3"
          aria-label="图表语义色板"
        >
          <span className="font-mono-num text-[11px]" style={{ color: "var(--fg-secondary)" }}>
            低饱和图表色板（随主题预设自动切换）
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {CHART_TOKENS.map((tok) => (
              <span
                key={tok.name}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono-num text-[10px]"
                style={{
                  background: "var(--bg-well)",
                  border: "1px solid var(--line-subtle)",
                  color: "var(--fg-secondary)",
                }}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${tok.className}`} aria-hidden="true" />
                <span>{tok.name.replace("--", "")}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
          可视化组件 ({filtered.length})
        </div>

        <motion.div
          key={tier}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={EASE_OUT}
          className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[304px]"
        >
          {filtered.map((item) => {
            const secMeta = SECTION_META[item.section];
            return (
              <article
                key={`${item.section}-${item.slug}`}
                onMouseEnter={() => preloadPreview(item.section, item.slug)}
                className="specimen-panel lift flex flex-col"
              >
                <LazyStage
                  eager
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
                      <h2 className="text-xs font-semibold truncate">{item.name}</h2>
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
      </section>
    </div>
  );
}
