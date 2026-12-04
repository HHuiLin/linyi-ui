"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotionConfig } from "motion/react";
import { Bot, Layers, LayoutGrid, PanelTop, Sparkles, Stamp, type LucideIcon } from "lucide-react";
import {
  SECTION_META,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import { cn } from "@/lib/cn";
import { PRESS_SCALE, SPRING_SMOOTH, SPRING_SNAPPY } from "@/lib/motion";
import { normalizePathname } from "@/lib/pathname";
import { useSitePath } from "@/components/site-path";
import {
  preloadPreview,
  preloadSectionPreviews,
} from "@/components/previews/preload-preview";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/ui/tooltip/component";
import { ProBadge } from "./ui/pro-badge";

type SidebarFilter = "all" | CatalogSection;

interface FilterOption {
  id: SidebarFilter;
  label: string;
  fullLabel: string;
  icon: LucideIcon;
}

const FILTER_OPTIONS: readonly FilterOption[] = [
  { id: "all", label: "全部", fullLabel: "全部组件", icon: LayoutGrid },
  { id: "ui", label: SECTION_META.ui.shortLabel, fullLabel: SECTION_META.ui.label, icon: Layers },
  { id: "motion", label: SECTION_META.motion.shortLabel, fullLabel: SECTION_META.motion.label, icon: Sparkles },
  { id: "oriental", label: SECTION_META.oriental.shortLabel, fullLabel: SECTION_META.oriental.label, icon: Stamp },
  { id: "agents", label: SECTION_META.agents.shortLabel, fullLabel: SECTION_META.agents.label, icon: Bot },
  { id: "blocks", label: SECTION_META.blocks.shortLabel, fullLabel: SECTION_META.blocks.label, icon: PanelTop },
];

const SECTIONS_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];
const EASE_OUT_CURVE = [0.16, 1, 0.3, 1] as const;

function getRouteCategory(pathname: string): CatalogSection | undefined {
  if (!pathname.startsWith("/components/")) return undefined;
  const seg = pathname.slice("/components/".length).split("/")[0];
  return SECTIONS_ORDER.includes(seg as CatalogSection) ? (seg as CatalogSection) : undefined;
}

interface SidebarFilterTabProps {
  option: FilterOption;
  active: boolean;
  value: SidebarFilter;
  reduced: boolean;
  tabId: string;
  panelId: string;
  onSelect: (next: SidebarFilter) => void;
}

function SidebarFilterTab({
  option,
  active,
  value,
  reduced,
  tabId,
  panelId,
  onSelect,
}: SidebarFilterTabProps) {
  const Icon = option.icon;
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    if (nextOpen && activeRef.current) return;
    setTooltipOpen(nextOpen);
  }, []);

  const layoutTransition = reduced ? { duration: 0 } : SPRING_SMOOTH;

  const button = (
    <motion.button
      id={tabId}
      type="button"
      role="tab"
      aria-label={option.fullLabel}
      aria-selected={active}
      aria-controls={panelId}
      tabIndex={active ? 0 : -1}
      layout
      layoutDependency={value}
      transition={{
        layout: layoutTransition,
        scale: SPRING_SNAPPY,
      }}
      whileTap={reduced ? undefined : { scale: PRESS_SCALE }}
      style={{
        borderRadius: 9999,
        background: active ? "var(--bg-surface)" : undefined,
        color: active ? "var(--fg-primary)" : "var(--fg-muted)",
        boxShadow: active ? "var(--tab-pill-shadow)" : undefined,
      }}
      onClick={() => {
        setTooltipOpen(false);
        onSelect(option.id);
      }}
      className={cn(
        "relative inline-flex h-7 min-w-7 shrink-0 items-center justify-start gap-0 overflow-hidden border-0 p-0 text-xs font-medium select-none cursor-pointer outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]",
        !active && "hover:bg-[var(--surface-hover)] hover:text-[var(--fg-primary)]"
      )}
    >
      <motion.span
        layout="position"
        layoutDependency={value}
        transition={layoutTransition}
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center"
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </motion.span>
      <motion.span
        layout="position"
        layoutDependency={value}
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: active ? 1 : 0,
          filter: reduced || active ? "blur(0px)" : "blur(4px)",
        }}
        transition={{
          layout: layoutTransition,
          opacity: { duration: active ? 0.18 : 0.1, ease: EASE_OUT_CURVE },
          filter: { duration: active ? 0.18 : 0.1, ease: EASE_OUT_CURVE },
        }}
        className={cn(
          "inline-flex shrink-0 overflow-hidden whitespace-nowrap",
          active ? "w-auto pr-2.5" : "w-0"
        )}
      >
        {option.label}
      </motion.span>
    </motion.button>
  );

  return (
    <Tooltip open={!active && tooltipOpen} onOpenChange={handleOpenChange}>
      <TooltipTrigger render={button} />
      <TooltipContent side="bottom" sideOffset={6}>
        {option.fullLabel}
      </TooltipContent>
    </Tooltip>
  );
}

interface SidebarNavProps {
  scope: "desktop" | "mobile";
  onNavigate?: () => void;
}

/**
 * 桌面侧边栏与移动抽屉共用的组件目录导航：
 * 顶部紧凑图标胶囊筛选（仅激活项平滑展开文字，未选项仅留图标并带浮层提示），下方按分区平铺组件列表，
 * 不重复顶栏集合入口，不画树形竖线，用字级与柔底胶囊区分层级。
 */
export function SidebarNav({ scope, onNavigate }: SidebarNavProps) {
  const pathname = useSitePath();
  const reduced = useReducedMotionConfig() ?? false;
  const tablistId = useId();
  const panelId = useId();
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const routeCategory = getRouteCategory(pathname);
  const [filterState, setFilterState] = useState<{
    routeCategory: CatalogSection | undefined;
    value: SidebarFilter;
  }>({ routeCategory, value: "all" });

  // 仅在路由所属分区变化时同步筛选：处于「全部」时保持不变，已按分区筛选时切到新分区（或回退到全部）
  if (filterState.routeCategory !== routeCategory) {
    setFilterState({
      routeCategory,
      value: filterState.value === "all" ? "all" : (routeCategory ?? "all"),
    });
  }

  const filter = filterState.value;

  const handleFilterChange = useCallback(
    (next: SidebarFilter) => {
      setFilterState({ routeCategory, value: next });
      if (scope === "desktop" && listRef.current) {
        listRef.current.scrollTop = 0;
      }
    },
    [routeCategory, scope]
  );

  // 路由切换后自动将当前激活的可见分区或组件滚动进入侧边栏可见区
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const activeEl = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (activeEl && !activeEl.closest("[hidden]") && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [pathname]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || target.getAttribute("role") !== "tab") return;
    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const idx = tabs.indexOf(target);
    if (idx === -1) return;

    let nextIdx: number | null = null;
    switch (event.key) {
      case "ArrowRight":
        nextIdx = (idx + 1) % tabs.length;
        break;
      case "ArrowLeft":
        nextIdx = (idx - 1 + tabs.length) % tabs.length;
        break;
      case "Home":
        nextIdx = 0;
        break;
      case "End":
        nextIdx = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIdx];
    nextTab?.focus();
    nextTab?.click();
  };

  return (
    <nav
      ref={navRef}
      aria-label="组件目录"
      className={scope === "desktop" ? "flex min-h-0 flex-col" : "pb-16"}
    >
      {/* 紧凑图标胶囊筛选：仅激活项展开文字，未选项只留图标。
          桌面端位于独立滚动区之外，不与列表重叠；移动抽屉内吸顶，并以更高层级盖住滚动中的列表。 */}
      <motion.section
        layoutRoot
        aria-label="按分类筛选组件目录"
        onKeyDown={handleTabKeyDown}
        className={scope === "desktop" ? "shrink-0 pb-3 pt-0.5" : "sticky top-0 z-20 pb-3 pt-0.5"}
        style={scope === "desktop" ? undefined : { background: "var(--bg-canvas)" }}
      >
        <TooltipProvider delay={200}>
          <motion.div
            layout
            layoutDependency={filter}
            transition={reduced ? { duration: 0 } : SPRING_SMOOTH}
            style={{
              borderRadius: 9999,
              background: "var(--bg-well)",
              border: "1px solid var(--line-subtle)",
            }}
            role="tablist"
            aria-label="筛选组件分类"
            className="inline-flex min-h-9 items-center gap-0.5 rounded-full p-0.5"
          >
            {FILTER_OPTIONS.map((opt) => (
              <SidebarFilterTab
                key={opt.id}
                option={opt}
                active={filter === opt.id}
                value={filter}
                reduced={reduced}
                tabId={`${tablistId}-${opt.id}`}
                panelId={panelId}
                onSelect={handleFilterChange}
              />
            ))}
          </motion.div>
        </TooltipProvider>
      </motion.section>

      <div
        ref={listRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${tablistId}-${filter}`}
        className={`relative z-0 isolate space-y-6 pt-1 ${
          scope === "desktop" ? "min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar pb-16 pr-1" : ""
        }`}
      >
        {SECTIONS_ORDER.map((sectionId) => {
          const meta = SECTION_META[sectionId];
          const items = getItemsBySection(sectionId);
          const isSectionIndexActive = pathname === normalizePathname(meta.href);
          const isHidden = filter !== "all" && filter !== sectionId;

          return (
            <section
              key={sectionId}
              hidden={isHidden}
              aria-labelledby={`nav-sec-${scope}-${sectionId}`}
            >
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
                    <li key={item.slug}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onMouseEnter={() => preloadPreview(item.section, item.slug)}
                        onFocus={() => preloadPreview(item.section, item.slug)}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-[13px] transition-colors",
                          !active && "hover:bg-[var(--surface-hover)] hover:text-[var(--fg-primary)]"
                        )}
                        style={{
                          background: active ? "var(--bg-well)" : undefined,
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
      </div>
    </nav>
  );
}
