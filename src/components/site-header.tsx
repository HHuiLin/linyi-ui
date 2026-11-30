"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  Volume2,
  VolumeX,
  ChevronDown,
  Layers,
  Sparkles,
  Stamp,
  Bot,
  LayoutGrid,
  LineChart,
  AudioLines,
  SlidersHorizontal,
} from "lucide-react";
import { CATALOG_ITEMS, CHART_COLLECTION, SECTION_META, SOUND_COLLECTION, getItemsBySection } from "@/data/catalog";
import { SOUND_EFFECT_NAMES } from "@/lib/sound";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";
import { isPathActive, normalizePathname } from "@/lib/pathname";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { SpringTabs } from "./ui/spring-tabs";
import { SidebarNav } from "./sidebar-nav";
import {
  useApp,
  type ThemePreference,
  type ThemePreset,
} from "./app-provider";

const DIRECT_NAV = [
  { href: "/components/oriental", label: SECTION_META.oriental.label, match: "/components/oriental" },
  { href: "/components/agents", label: SECTION_META.agents.label, match: "/components/agents" },
  { href: "/components/blocks", label: SECTION_META.blocks.label, match: "/components/blocks" },
  { href: "/templates", label: "模板", match: "/templates" },
  { href: "/pricing", label: "定价", match: "/pricing" },
];

const MOBILE_NAV = [
  { href: "/components", label: "全部组件", match: "/components", exact: true },
  { href: "/components/ui", label: SECTION_META.ui.label, match: "/components/ui" },
  { href: "/components/motion", label: SECTION_META.motion.label, match: "/components/motion" },
  { href: "/components/oriental", label: SECTION_META.oriental.label, match: "/components/oriental" },
  { href: "/components/agents", label: SECTION_META.agents.label, match: "/components/agents" },
  { href: "/components/blocks", label: SECTION_META.blocks.label, match: "/components/blocks" },
  { href: CHART_COLLECTION.href, label: CHART_COLLECTION.label, match: "/charts" },
  { href: "/sounds", label: "交互音效", match: "/sounds" },
  { href: "/templates", label: "模板", match: "/templates" },
  { href: "/pricing", label: "定价与授权", match: "/pricing" },
];

const THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

const PRESET_OPTIONS = [
  { id: "xuan" as ThemePreset, label: "东方素宣" },
  { id: "neutral" as ThemePreset, label: "中性极简" },
] as const;

export function SiteHeader() {
  const rawPathname = usePathname();
  const pathname = normalizePathname(rawPathname);
  const {
    themePref,
    setThemePref,
    preset,
    setPreset,
    setCmdOpen,
    proUnlocked,
    proTier,
    mobileNavOpen,
    setMobileNavOpen,
    soundEnabled,
    toggleSound,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const appearanceRef = useRef<HTMLDivElement>(null);

  const isCatalogRoute =
    pathname === "/components" ||
    pathname.startsWith("/components/") ||
    pathname === "/charts" ||
    pathname === "/sounds" ||
    pathname === "/blocks";

  // 页头版心跟随页面主体版心，超宽屏下品牌标识与正文左边缘对齐
  const headerMaxWidth = isCatalogRoute
    ? "max-w-[1440px]"
    : /^\/templates\/[^/]+/.test(pathname)
      ? "max-w-[1360px]"
      : "max-w-[1160px]";

  // 与一级导航互斥：东方雅集、AI 代理、业务区块由一级导航高亮，其余目录与聚合页由“组件”下拉高亮
  const isComponentsActive =
    pathname === "/components" ||
    isPathActive(pathname, "/components/ui") ||
    isPathActive(pathname, "/components/motion") ||
    isPathActive(pathname, "/charts") ||
    isPathActive(pathname, "/sounds");

  const componentSections = [
    {
      href: "/components",
      label: "全部组件",
      desc: "按分区、权限与关键词筛选全部目录",
      count: CATALOG_ITEMS.length,
      icon: LayoutGrid,
      exact: true,
    },
    {
      href: "/components/ui",
      label: SECTION_META.ui.label,
      desc: "按钮、输入、弹窗与无障碍表单控件",
      count: getItemsBySection("ui").length,
      icon: Layers,
    },
    {
      href: "/components/motion",
      label: SECTION_META.motion.label,
      desc: "透镜、书架、滑块与动效控件",
      count: getItemsBySection("motion").length,
      icon: Sparkles,
    },
    {
      href: "/components/oriental",
      label: SECTION_META.oriental.label,
      desc: "宋窑釉面、花窗、大漆与水墨器物",
      count: getItemsBySection("oriental").length,
      icon: Stamp,
    },
    {
      href: "/components/agents",
      label: SECTION_META.agents.label,
      desc: "对话输入、推理树、审批与产物分屏",
      count: getItemsBySection("agents").length,
      icon: Bot,
    },
    {
      href: "/components/blocks",
      label: SECTION_META.blocks.label,
      desc: "数据表格、定价矩阵、指标大屏与认证",
      count: getItemsBySection("blocks").length,
      icon: LayoutGrid,
    },
  ];

  const specialCollections = [
    {
      href: CHART_COLLECTION.href,
      label: CHART_COLLECTION.label,
      desc: "8 色语义色板",
      count: CHART_COLLECTION.refs.length,
      icon: LineChart,
    },
    {
      href: SOUND_COLLECTION.href,
      label: SOUND_COLLECTION.label,
      desc: `${SOUND_EFFECT_NAMES.length} 种 Web Audio 实时合成音`,
      count: SOUND_EFFECT_NAMES.length,
      icon: AudioLines,
    },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
    setMenuOpen(false);
    setAppearanceOpen(false);
  }, [pathname, setMobileNavOpen]);

  useEffect(() => {
    if (!menuOpen && !appearanceOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (appearanceOpen && appearanceRef.current && !appearanceRef.current.contains(target)) {
        setAppearanceOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setAppearanceOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, appearanceOpen]);

  const pathRef = useRef(pathname);
  useEffect(() => {
    if (pathRef.current === pathname) return;
    pathRef.current = pathname;
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileNavOpen, setMobileNavOpen]);

  const showGlass = scrolled || isCatalogRoute || mobileNavOpen;
  const hasCustomAppearance = preset !== "xuan";

  return (
    <header
      className={`sticky top-0 z-[var(--z-header)] h-[length:var(--site-header-h)] transition-[height,background-color,border-color,backdrop-filter] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        showGlass ? "site-header-glass" : "bg-transparent"
      }`}
      style={{
        borderBottom: showGlass ? "1px solid var(--line-subtle)" : "1px solid transparent",
      }}
    >
      <div className={`${headerMaxWidth} mx-auto h-full px-3.5 sm:px-6 ${isCatalogRoute ? "lg:px-8" : ""} flex items-center justify-between gap-2 sm:gap-3 lg:gap-4`}>
        {/* Left: Mobile Menu + Brand + Desktop Nav */}
        <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-expanded={mobileNavOpen}
            className="xl:hidden ui-btn ui-btn-ghost w-control-md h-control-md flex-shrink-0"
            aria-label={mobileNavOpen ? "关闭导航" : "打开导航"}
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link href="/" className="group flex items-center gap-2 sm:gap-2.5 flex-shrink-0 py-1.5 whitespace-nowrap">
            <span
              className="w-6 h-6 rounded-[8px] flex items-center justify-center flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-active:scale-90"
              style={{
                background: "var(--bg-inverse)",
                color: "var(--fg-inverse)",
                boxShadow:
                  "0 2px 6px -2px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.3)",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 2.5V11.5H11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
                <circle
                  cx="10.2"
                  cy="3.8"
                  r="1.85"
                  className="origin-center [transform-box:fill-box] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.35]"
                  style={{ fill: "var(--accent)" }}
                />
              </svg>
            </span>
            <span className="text-sm font-semibold tracking-tight">Linyi UI</span>
          </Link>

          <nav aria-label="主导航" className="hidden xl:flex items-center gap-0.5 text-[13px] flex-shrink-0">
            {/* Components Popover Trigger */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onMouseEnter={() => preloadRoutePreviews("/components")}
                onClick={() => {
                  setAppearanceOpen(false);
                  setMenuOpen((v) => !v);
                }}
                className="tactile-ghost relative px-2.5 xl:px-3 py-1.5 rounded-full whitespace-nowrap inline-flex items-center gap-1 cursor-pointer hover:text-[var(--fg-primary)]"
                style={{
                  color: isComponentsActive || menuOpen ? "var(--fg-primary)" : "var(--fg-secondary)",
                  fontWeight: isComponentsActive || menuOpen ? 500 : 400,
                }}
              >
                {isComponentsActive && (
                  <motion.span
                    layoutId="top-nav-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      background: "var(--groove-bg)",
                      border: "1px solid var(--lacquer-edge)",
                      boxShadow: "var(--track-shadow)",
                    }}
                  />
                )}
                <span className="relative z-10">组件</span>
                <ChevronDown
                  className={`relative z-10 w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={EASE_OUT}
                    className="absolute left-0 top-full mt-2 w-[328px] p-1.5 rounded-[16px] z-[var(--z-popover)] space-y-1"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--line-strong)",
                      boxShadow: "var(--elevation-popover)",
                    }}
                  >
                    <div>
                      {componentSections.map((sec) => {
                        const Icon = sec.icon;
                        const active = isPathActive(pathname, sec.href, sec.exact);
                        return (
                          <Link
                            key={sec.href}
                            href={sec.href}
                            role="menuitem"
                            onMouseEnter={() => preloadRoutePreviews(sec.href)}
                            onFocus={() => preloadRoutePreviews(sec.href)}
                            onClick={() => setMenuOpen(false)}
                            className="tactile-ghost flex items-center gap-3 px-2.5 py-2 rounded-[11px] group"
                            data-active={active ? "true" : undefined}
                          >
                            <span
                              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                background: "var(--bg-surface-2)",
                                border: "1px solid var(--line-subtle)",
                                color: active ? "var(--accent)" : "var(--fg-secondary)",
                              }}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-medium text-[var(--fg-primary)] leading-snug">
                                {sec.label}
                              </span>
                              <span
                                className="block text-[11px] truncate leading-snug"
                                style={{ color: "var(--fg-muted)" }}
                              >
                                {sec.desc}
                              </span>
                            </span>
                            <span
                              className="font-mono-num text-[11px] flex-shrink-0 tabular-nums"
                              style={{ color: "var(--fg-muted)" }}
                            >
                              {sec.count}
                            </span>
                          </Link>
                        );
                      })}
                    </div>

                    <div
                      className="pt-1 grid grid-cols-2 gap-1"
                      style={{ borderTop: "1px solid var(--line-subtle)" }}
                    >
                      {specialCollections.map((col) => {
                        const Icon = col.icon;
                        const active = isPathActive(pathname, col.href);
                        return (
                          <Link
                            key={col.href}
                            href={col.href}
                            role="menuitem"
                            onMouseEnter={() => preloadRoutePreviews(col.href)}
                            onFocus={() => preloadRoutePreviews(col.href)}
                            onClick={() => setMenuOpen(false)}
                            className="tactile-ghost flex items-center gap-2 px-2.5 py-2 rounded-[10px]"
                            data-active={active ? "true" : undefined}
                          >
                            <Icon
                              className="w-3.5 h-3.5 flex-shrink-0"
                              style={{ color: active ? "var(--accent)" : "var(--fg-secondary)" }}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-medium text-[var(--fg-primary)] leading-tight">
                                {col.label}
                              </span>
                              <span className="block font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                                {col.count} 项
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {DIRECT_NAV.map((item) => {
              const active =
                isPathActive(pathname, item.match) ||
                (item.match === "/components/blocks" && pathname === "/blocks");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => preloadRoutePreviews(item.href)}
                  onFocus={() => preloadRoutePreviews(item.href)}
                  className="tactile-ghost relative px-2.5 xl:px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0 hover:text-[var(--fg-primary)]"
                  style={{
                    color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="top-nav-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background: "var(--groove-bg)",
                        border: "1px solid var(--lacquer-edge)",
                        boxShadow: "var(--track-shadow)",
                      }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Pill Search + Sound + Appearance Preset/Density + Theme Switcher + Pro CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="ui-btn ui-btn-default h-control-md w-control-md lg:w-44 lg:px-3.5 text-xs justify-center lg:justify-between whitespace-nowrap"
            aria-label="搜索组件"
          >
            <span className="flex items-center gap-2 opacity-70">
              <Search className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden lg:inline">搜索组件</span>
            </span>
            <kbd
              className="font-mono-num text-[10px] hidden lg:inline px-1.5 py-0.5 rounded"
              style={{
                background: "var(--bg-surface-2)",
                color: "var(--fg-muted)",
              }}
            >
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="ui-btn ui-btn-ghost w-control-md h-control-md flex-shrink-0"
            aria-label={soundEnabled ? "静音交互音效" : "开启交互音效"}
            title={soundEnabled ? "交互音效：已开启" : "交互音效：已静音"}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-60" />
            )}
          </button>

          {/* Appearance Popover: Theme Preset (东方素宣 / 中性极简) */}
          <div ref={appearanceRef} className="relative hidden sm:block">
            <button
              type="button"
              aria-expanded={appearanceOpen}
              aria-haspopup="dialog"
              aria-label="主题预设"
              title="切换主题预设"
              onClick={() => {
                setMenuOpen(false);
                setAppearanceOpen((v) => !v);
              }}
              className="ui-btn ui-btn-ghost relative w-control-md h-control-md flex-shrink-0"
              style={appearanceOpen ? { color: "var(--fg-primary)" } : undefined}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {hasCustomAppearance && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                  style={{ background: "var(--accent)" }}
                />
              )}
            </button>

            <AnimatePresence>
              {appearanceOpen && (
                <motion.div
                  role="dialog"
                  aria-label="主题预设设置"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={EASE_OUT}
                  className="absolute right-0 top-full mt-2 w-[264px] p-3.5 rounded-[16px] z-[var(--z-popover)] space-y-3.5"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--line-strong)",
                    boxShadow: "var(--elevation-popover)",
                  }}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-fg">主题预设</span>
                      <span className="font-mono-num text-fg-muted">
                        {preset === "xuan" ? "xuan" : "neutral"}
                      </span>
                    </div>
                    <SpringTabs
                      layoutId="header-preset-pill"
                      ariaLabel="主题预设切换"
                      size="sm"
                      fullWidth
                      options={PRESET_OPTIONS}
                      value={preset}
                      onChange={setPreset}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden sm:block">
            <SpringTabs
              layoutId="header-theme-pill"
              ariaLabel="主题切换"
              variant="icon"
              options={THEME_OPTIONS}
              value={themePref}
              onChange={setThemePref}
            />
          </div>

          <Link
            href="/pro"
            className={`${proUnlocked ? "ui-btn ui-btn-default" : "pro-shine-btn ui-btn ui-btn-solid"} hidden md:inline-flex h-control-md px-3.5 text-xs whitespace-nowrap`}
          >
            <span>
              {proUnlocked ? (proTier === "team" ? "团队已解锁" : "Pro 已解锁") : "获取 Pro"}
            </span>
          </Link>
        </div>
      </div>

      {mobileNavOpen &&
        createPortal(
          <div className="xl:hidden">
            <motion.button
              type="button"
              aria-label="关闭导航"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={EASE_OUT}
              className="fixed inset-0 z-[var(--z-modal)] cursor-default"
              style={{ background: "rgba(14,14,13,0.45)" }}
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="导航"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={SPRING_SNAPPY}
              className="fixed left-0 top-0 z-[var(--z-modal)] flex h-full w-[min(18rem,calc(100vw-3rem))] flex-col overflow-y-auto overscroll-contain pt-[max(0.75rem,env(safe-area-inset-top))] pr-3 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))]"
              style={{
                background: "var(--bg-canvas)",
                borderRight: "1px solid var(--line-subtle)",
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold">Linyi UI</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="ui-btn ui-btn-ghost h-8 w-8"
                  aria-label="关闭导航"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1">
                {MOBILE_NAV.map((item) => {
                  const active = isPathActive(pathname, item.match, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onMouseEnter={() => preloadRoutePreviews(item.href)}
                      onFocus={() => preloadRoutePreviews(item.href)}
                      onClick={() => setMobileNavOpen(false)}
                      className="tactile-ghost min-h-control-sm rounded-[10px] px-2.5 py-2 text-xs font-medium"
                      style={{ color: active ? "var(--fg-primary)" : "var(--fg-secondary)" }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div
                className="mt-4 space-y-2.5 border-t pt-3 sm:hidden"
                style={{ borderColor: "var(--line-subtle)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    明暗外观
                  </span>
                  <SpringTabs
                    layoutId="drawer-theme-pill"
                    ariaLabel="明暗外观"
                    size="sm"
                    options={THEME_OPTIONS}
                    value={themePref}
                    onChange={setThemePref}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    主题预设
                  </span>
                  <SpringTabs
                    layoutId="drawer-preset-pill"
                    ariaLabel="主题预设"
                    size="sm"
                    options={PRESET_OPTIONS}
                    value={preset}
                    onChange={setPreset}
                  />
                </div>
              </div>

              <Link
                href="/pro"
                onClick={() => setMobileNavOpen(false)}
                className={`${proUnlocked ? "ui-btn ui-btn-default" : "ui-btn ui-btn-solid"} mt-4 h-control-md md:hidden`}
              >
                <span>
                  {proUnlocked ? (proTier === "team" ? "团队已解锁" : "Pro 已解锁") : "获取 Pro"}
                </span>
              </Link>

              <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--line-subtle)" }}>
                <SidebarNav scope="mobile" onNavigate={() => setMobileNavOpen(false)} />
              </div>
            </motion.aside>
          </div>,
          document.body
        )}
    </header>
  );
}
