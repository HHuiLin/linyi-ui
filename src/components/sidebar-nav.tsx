"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Bot, Layers, LayoutGrid, PanelTop, Sparkles, Stamp, type LucideIcon } from "lucide-react";
import {
  SECTION_META,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";
import { normalizePathname } from "@/lib/pathname";
import { useSitePath } from "@/components/site-path";
import {
  preloadPreview,
  preloadSectionPreviews,
} from "@/components/previews/preload-preview";
import { ProBadge } from "./ui/pro-badge";

type SidebarFilter = "all" | CatalogSection;

const FILTER_OPTIONS: readonly {
  id: SidebarFilter;
  label: string;
  fullLabel: string;
  icon: LucideIcon;
}[] = [
  { id: "all", label: "全部", fullLabel: "全部组件", icon: LayoutGrid },
  { id: "ui", label: SECTION_META.ui.shortLabel, fullLabel: SECTION_META.ui.label, icon: Layers },
  { id: "motion", label: SECTION_META.motion.shortLabel, fullLabel: SECTION_META.motion.label, icon: Sparkles },
  { id: "oriental", label: SECTION_META.oriental.shortLabel, fullLabel: SECTION_META.oriental.label, icon: Stamp },
  { id: "agents", label: SECTION_META.agents.shortLabel, fullLabel: SECTION_META.agents.label, icon: Bot },
  { id: "blocks", label: SECTION_META.blocks.shortLabel, fullLabel: SECTION_META.blocks.label, icon: PanelTop },
];

const SECTIONS_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

interface SidebarNavProps {
  scope: "desktop" | "mobile";
  onNavigate?: () => void;
}

/**
 * 桌面侧边栏与移动抽屉共用的组件目录导航：
 * 顶部紧凑图标胶囊筛选（仅激活项展开文字，未选项仅留图标），下方按分区平铺组件列表，
 * 不重复顶栏集合入口，不画树形竖线，用字级与柔底胶囊区分层级。
 */
export function SidebarNav({ scope, onNavigate }: SidebarNavProps) {
  const pathname = useSitePath();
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
    <nav
      ref={navRef}
      aria-label="组件目录"
      className={scope === "desktop" ? "flex min-h-0 flex-col" : "pb-16"}
    >
      {/* 紧凑图标胶囊筛选：仅激活项显示文字，其余保持纯图标。
          桌面端位于独立滚动区之外，不与列表重叠；移动抽屉内吸顶，并以更高层级盖住滚动中的列表。 */}
      <div
        className={scope === "desktop" ? "shrink-0 pb-3 pt-0.5" : "sticky top-0 z-20 pb-3 pt-0.5"}
        style={scope === "desktop" ? undefined : { background: "var(--bg-canvas)" }}
      >
        <div
          role="tablist"
          aria-label="筛选组件分类"
          className="inline-flex min-h-9 items-center gap-0.5 rounded-full p-0.5"
          style={{
            background: "var(--bg-well)",
            border: "1px solid var(--line-subtle)",
          }}
        >
          {FILTER_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={opt.fullLabel}
                title={opt.fullLabel}
                onClick={() => setFilter(opt.id)}
                className={`relative inline-flex h-7 items-center justify-center rounded-full text-xs transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active ? "gap-1.5 px-2.5 font-medium" : "w-7"
                }`}
                style={{
                  color: active ? "var(--fg-primary)" : "var(--fg-muted)",
                }}
              >
                {active && (
                  <motion.span
                    layoutId={`sidebar-filter-${scope}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      background: "var(--bg-surface)",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                    }}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                {active && <span className="relative z-10 whitespace-nowrap">{opt.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        key={filter}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={EASE_OUT}
        className={`relative z-0 isolate space-y-6 pt-1 ${
          scope === "desktop" ? "min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar pb-16 pr-1" : ""
        }`}
      >
        {visibleSections.map((sectionId) => {
          const meta = SECTION_META[sectionId];
          const items = getItemsBySection(sectionId);
          const isSectionIndexActive = pathname === normalizePathname(meta.href);

          return (
            <section key={sectionId} aria-labelledby={`nav-sec-${scope}-${sectionId}`}>
              <Link
                id={`nav-sec-${scope}-${sectionId}`}
                href={meta.href}
                aria-current={isSectionIndexActive ? "page" : undefined}
                onMouseEnter={() => preloadSectionPreviews(sectionId)}
                onFocus={() => preloadSectionPreviews(sectionId)}
                onClick={onNavigate}
                className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-medium tracking-wider transition-colors hover:text-[var(--fg-primary)]"
                style={{
                  color: isSectionIndexActive ? "var(--fg-primary)" : "var(--fg-muted)",
                }}
              >
                <span>{meta.label}</span>
                <span
                  className="font-mono-num rounded-full px-1.5 py-[1px] text-[10px] font-normal tabular-nums"
                  style={{
                    background: "var(--bg-well)",
                    color: isSectionIndexActive ? "var(--accent)" : "var(--fg-muted)",
                  }}
                >
                  {items.length}
                </span>
              </Link>

              <ul role="list" className="space-y-0.5">
                {items.map((item) => {
                  const href = `/components/${item.section}/${item.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={item.slug} className="relative">
                      {active && (
                        <motion.span
                          layoutId={`nav-active-${scope}`}
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-full pointer-events-none"
                          style={{ background: "var(--bg-well)" }}
                        />
                      )}
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onMouseEnter={() => preloadPreview(item.section, item.slug)}
                        onFocus={() => preloadPreview(item.section, item.slug)}
                        onClick={onNavigate}
                        className="relative z-10 flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-[13px] transition-colors hover:text-[var(--fg-primary)]"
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
