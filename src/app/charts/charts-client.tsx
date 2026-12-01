"use client";

import { useMemo, useState } from "react";
import {
  CHART_COLLECTION,
  SECTION_META,
  getCatalogItem,
  type CatalogItem,
  type ItemTier,
} from "@/data/catalog";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { SpecimenCard } from "@/components/previews/specimen-card";
import { useApp } from "@/components/app-provider";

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
  { id: "free" as const, label: "免费" },
  { id: "pro" as const, label: "Pro" },
] as const;

export function ChartsClient() {
  const { theme } = useApp();
  const [tier, setTier] = useState<"all" | ItemTier>("all");

  const chartItems = useMemo<CatalogItem[]>(() => {
    return CHART_COLLECTION.refs.map((ref) => getCatalogItem(ref.section, ref.slug)).filter(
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
          {CHART_COLLECTION.label} · {chartItems.length} 个
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{CHART_COLLECTION.label}</h1>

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
            图表色板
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

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[304px]">
          {filtered.map((item) => (
            <SpecimenCard
              key={`${item.section}-${item.slug}`}
              section={item.section}
              slug={item.slug}
              name={item.name}
              code={item.code}
              tier={item.tier}
              summary={item.summary}
              sectionLabel={SECTION_META[item.section].label}
              titleAs="h2"
              eager
              forcedTheme={theme}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
