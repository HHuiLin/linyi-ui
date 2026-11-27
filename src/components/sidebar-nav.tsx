"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { SECTION_META, getItemsBySection, type CatalogSection } from "@/data/catalog";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "./ui/spring-tabs";
import { ProBadge } from "./ui/pro-badge";

type SidebarFilter = "all" | CatalogSection;

const FILTER_OPTIONS = [
  { id: "all" as SidebarFilter, label: "全部" },
  { id: "ui" as SidebarFilter, label: "基础" },
  { id: "motion" as SidebarFilter, label: "组件" },
  { id: "oriental" as SidebarFilter, label: "雅集" },
  { id: "agents" as SidebarFilter, label: "代理" },
  { id: "blocks" as SidebarFilter, label: "区块" },
] as const;

const SECTIONS_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

interface SidebarNavProps {
  scope: "desktop" | "mobile";
  onNavigate?: () => void;
}

/**
 * Vertical tree-rail catalog navigation.
 * - UX: Single-row compact SpringTabs filter + vertical hairline rail + gliding left accent bar + clear Pro labels.
 * - DX: Pure data-driven rendering from CATALOG_ITEMS with zero duplicated section JSX.
 * - AX: Semantic <nav>, <ul role="list">, aria-current="page", explicit text badges instead of ambiguous dots.
 */
export function SidebarNav({ scope, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const [filter, setFilter] = useState<SidebarFilter>("all");

  const visibleSections = filter === "all" ? SECTIONS_ORDER : [filter];

  return (
    <nav aria-label="组件目录" className="space-y-5 pb-24">
      <SpringTabs
        layoutId={`sidebar-filter-${scope}`}
        ariaLabel="筛选组件分类"
        variant="segmented"
        options={FILTER_OPTIONS}
        value={filter}
        onChange={setFilter}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={EASE_OUT}
          className="space-y-5"
        >
          {visibleSections.map((sectionId) => {
            const meta = SECTION_META[sectionId];
            const items = getItemsBySection(sectionId);
            const isSectionIndexActive = pathname === meta.href;

            return (
              <section key={sectionId} aria-labelledby={`nav-sec-${scope}-${sectionId}`}>
                {/* Section Header acts directly as index link — no duplicate overview list */}
                <Link
                  id={`nav-sec-${scope}-${sectionId}`}
                  href={meta.href}
                  aria-current={isSectionIndexActive ? "page" : undefined}
                  onClick={onNavigate}
                  className="flex items-center justify-between px-2.5 min-h-[32px] rounded-[8px] text-xs font-semibold transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05] mb-1"
                  style={{
                    color: isSectionIndexActive ? "var(--fg-primary)" : "var(--fg-secondary)",
                    background: isSectionIndexActive ? "var(--bg-surface)" : undefined,
                    border: isSectionIndexActive
                      ? "1px solid var(--line-subtle)"
                      : "1px solid transparent",
                  }}
                >
                  <span>{meta.label}</span>
                  <span
                    className="font-mono-num text-[10px] font-normal px-1.5 py-0.5 rounded-full"
                    style={{
                      background: "var(--bg-well)",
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
                          onClick={onNavigate}
                          className="flex items-center justify-between gap-2 px-2.5 min-h-[32px] rounded-[8px] text-xs transition-colors hover:bg-black/[0.035] dark:hover:bg-white/[0.04]"
                          style={{
                            background: active ? "var(--bg-surface)" : undefined,
                            color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                            fontWeight: active ? 500 : 400,
                            boxShadow: active ? "0 1px 2px rgba(0,0,0,0.04)" : undefined,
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
      </AnimatePresence>
    </nav>
  );
}
