"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { AudioLines, LayoutGrid, LineChart } from "lucide-react";
import {
  CATALOG_ITEMS,
  CHART_COLLECTION,
  SECTION_META,
  SOUND_COLLECTION,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import { SOUND_EFFECT_NAMES } from "@/lib/sound";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";
import { normalizePathname } from "@/lib/pathname";
import {
  preloadPreview,
  preloadRoutePreviews,
  preloadSectionPreviews,
} from "@/components/previews/preload-preview";
import { SpringTabs } from "./ui/spring-tabs";
import { ProBadge } from "./ui/pro-badge";

type SidebarFilter = "all" | CatalogSection;

const FILTER_OPTIONS = [
  { id: "all" as SidebarFilter, label: "全部" },
  { id: "ui" as SidebarFilter, label: SECTION_META.ui.shortLabel },
  { id: "motion" as SidebarFilter, label: SECTION_META.motion.shortLabel },
  { id: "oriental" as SidebarFilter, label: SECTION_META.oriental.shortLabel },
  { id: "agents" as SidebarFilter, label: SECTION_META.agents.shortLabel },
  { id: "blocks" as SidebarFilter, label: SECTION_META.blocks.shortLabel },
] as const;

const SECTIONS_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

const COLLECTION_LINKS = [
  { href: "/components", label: "全部组件", count: CATALOG_ITEMS.length, icon: LayoutGrid },
  { href: CHART_COLLECTION.href, label: CHART_COLLECTION.label, count: CHART_COLLECTION.refs.length, icon: LineChart },
  { href: SOUND_COLLECTION.href, label: SOUND_COLLECTION.label, count: SOUND_EFFECT_NAMES.length, icon: AudioLines },
] as const;

interface SidebarNavProps {
  scope: "desktop" | "mobile";
  onNavigate?: () => void;
}

/**
 * Vertical tree-rail catalog navigation.
 * - UX: Single-row compact SpringTabs filter + vertical hairline rail + gliding left accent bar + auto-scroll to active entry.
 * - DX: Pure data-driven rendering from CATALOG_ITEMS with normalized path matching.
 * - AX: Semantic <nav>, <ul role="list">, aria-current="page", explicit text badges instead of ambiguous dots.
 */
export function SidebarNav({ scope, onNavigate }: SidebarNavProps) {
  const rawPathname = usePathname();
  const pathname = normalizePathname(rawPathname);
  const [filter, setFilter] = useState<SidebarFilter>("all");
  const navRef = useRef<HTMLElement>(null);

  // 若用户通过顶栏或站内链接切换到当前筛选区以外的分区，自动恢复“全部”以便高亮项可见
  useEffect(() => {
    if (filter === "all") return;
    if (pathname.startsWith("/components/")) {
      const seg = pathname.slice("/components/".length).split("/")[0];
      if (seg && seg !== filter && SECTIONS_ORDER.includes(seg as CatalogSection)) {
        setFilter("all");
      }
    }
  }, [pathname, filter]);

  // 路由切换后自动将当前激活的分区或组件滚动进入侧边栏可见区
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const activeEl = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [pathname, filter]);

  const visibleSections = filter === "all" ? SECTIONS_ORDER : [filter];

  return (
    <nav ref={navRef} aria-label="组件目录" className="space-y-4 pb-24">
      <div className="space-y-0.5">
        {COLLECTION_LINKS.map((col) => {
          const Icon = col.icon;
          const active = pathname === col.href;
          return (
            <Link
              key={col.href}
              href={col.href}
              aria-current={active ? "page" : undefined}
              onMouseEnter={() => preloadRoutePreviews(col.href)}
              onFocus={() => preloadRoutePreviews(col.href)}
              onClick={onNavigate}
              className="tactile-ghost flex items-center justify-between px-2.5 min-h-control-sm rounded-[8px] text-xs hover:text-[var(--fg-primary)]"
              style={{
                color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                fontWeight: active ? 600 : 500,
              }}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Icon
                  className="w-3.5 h-3.5 flex-shrink-0"
                  style={{ color: active ? "var(--accent)" : "var(--fg-muted)" }}
                  aria-hidden="true"
                />
                <span className="truncate">{col.label}</span>
              </span>
              <span
                className="tactile-track font-mono-num text-[10px] font-normal px-1.5 py-0.5 rounded-full"
                style={{
                  color: active ? "var(--accent)" : "var(--fg-muted)",
                }}
              >
                {col.count}
              </span>
            </Link>
          );
        })}
      </div>

      <SpringTabs
        layoutId={`sidebar-filter-${scope}`}
        ariaLabel="筛选组件分类"
        variant="segmented"
        options={FILTER_OPTIONS}
        value={filter}
        onChange={setFilter}
      />

      <motion.div
        key={filter}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={EASE_OUT}
        className="space-y-5"
      >
        {visibleSections.map((sectionId) => {
          const meta = SECTION_META[sectionId];
          const items = getItemsBySection(sectionId);
          const isSectionIndexActive = pathname === normalizePathname(meta.href);

          return (
            <section key={sectionId} aria-labelledby={`nav-sec-${scope}-${sectionId}`}>
              {/* Section Header acts directly as index link — no duplicate overview list */}
              <Link
                id={`nav-sec-${scope}-${sectionId}`}
                href={meta.href}
                aria-current={isSectionIndexActive ? "page" : undefined}
                onMouseEnter={() => preloadSectionPreviews(sectionId)}
                onFocus={() => preloadSectionPreviews(sectionId)}
                onClick={onNavigate}
                className="tactile-ghost flex items-center justify-between px-2.5 min-h-control-sm rounded-[8px] text-xs font-semibold mb-1 hover:text-[var(--fg-primary)]"
                style={{
                  color: isSectionIndexActive ? "var(--fg-primary)" : "var(--fg-secondary)",
                }}
              >
                <span>{meta.label}</span>
                <span
                  className="tactile-track font-mono-num text-[10px] font-normal px-1.5 py-0.5 rounded-full"
                  style={{
                    color: isSectionIndexActive ? "var(--accent)" : "var(--fg-muted)",
                  }}
                >
                  {items.length}
                </span>
              </Link>

              {/* Vertical Hairline Tree Rail */}
              <ul
                role="list"
                className="ml-2.5 pl-2.5 space-y-0.5"
                style={{ borderLeft: "1px solid var(--line-subtle)" }}
              >
                {items.map((item) => {
                  const href = `/components/${item.section}/${item.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={item.slug} className="relative">
                      {active && (
                        <motion.span
                          layoutId={`nav-rail-${scope}`}
                          transition={SPRING_SNAPPY}
                          className="absolute -left-[11.5px] top-1.5 bottom-1.5 w-[2px] rounded-full pointer-events-none"
                          style={{ background: "var(--accent)" }}
                        />
                      )}
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onMouseEnter={() => preloadPreview(item.section, item.slug)}
                        onFocus={() => preloadPreview(item.section, item.slug)}
                        onClick={onNavigate}
                        className="tactile-ghost flex items-center justify-between gap-2 px-2.5 min-h-control-sm rounded-[8px] text-xs hover:text-[var(--fg-primary)]"
                        style={{
                          color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                          fontWeight: active ? 500 : 400,
                        }}
                      >
                        <span className="truncate">{item.name}</span>
                        {item.tier === "pro" && <ProBadge />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </motion.div>
    </nav>
  );
}
