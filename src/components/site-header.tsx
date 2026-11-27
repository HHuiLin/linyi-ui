"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Search, Sun, Moon, Monitor, Menu, X, ArrowUpRight } from "lucide-react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { SpringTabs } from "./ui/spring-tabs";
import { useApp, type ThemePreference } from "./app-provider";

const TOP_NAV = [
  { href: "/components/ui", label: "基础", match: "/components/ui" },
  { href: "/components/motion", label: "组件", match: "/components/motion" },
  { href: "/components/oriental", label: "东方雅集", match: "/components/oriental" },
  { href: "/components/blocks", label: "区块", match: "/components/blocks" },
  { href: "/components/agents", label: "AI 代理", match: "/components/agents" },
  { href: "/templates", label: "模板", match: "/templates" },
  { href: "/pricing", label: "定价", match: "/pricing" },
];

const THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const {
    themePref,
    setThemePref,
    setCmdOpen,
    proUnlocked,
    proTier,
    mobileNavOpen,
    setMobileNavOpen,
  } = useApp();

  const isCatalogRoute = pathname.startsWith("/components");

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname, setMobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen, setMobileNavOpen]);

  return (
    <header
      className="site-header-glass sticky top-0 z-40 h-14 transition-colors"
      style={{
        borderBottom: "1px solid var(--line-subtle)",
      }}
    >
      <div className="max-w-[1440px] mx-auto h-full px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
        {/* Left: Mobile/Tablet Menu + Brand + Desktop Nav Links */}
        <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-expanded={mobileNavOpen}
            className="lg:hidden ui-btn ui-btn-ghost w-9 h-9 flex-shrink-0"
            aria-label={mobileNavOpen ? "关闭导航" : "打开导航"}
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link href="/" className="group flex items-center gap-2 sm:gap-2.5 flex-shrink-0 py-1.5 whitespace-nowrap">
            <span
              className="w-7 h-7 rounded-[9px] flex items-center justify-center flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-active:scale-90"
              style={{
                background: "var(--bg-inverse)",
                color: "var(--fg-inverse)",
                boxShadow: "0 2px 6px -2px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.3)",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 2.5V11.5H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
                <circle
                  cx="10.2"
                  cy="3.8"
                  r="1.8"
                  className="origin-center [transform-box:fill-box] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.35]"
                  style={{ fill: "var(--accent)" }}
                />
              </svg>
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Linyi UI</span>
          </Link>

          <nav aria-label="主导航" className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[13px] flex-shrink-0">
            {TOP_NAV.map((item) => {
              const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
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

        {/* Right: Search + 3-Way Spring Theme Switcher + Get Pro */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="ui-btn ui-btn-default h-9 w-9 xl:w-36 xl:px-3 text-xs justify-center xl:justify-between whitespace-nowrap"
            aria-label="搜索组件"
          >
            <span className="flex items-center gap-1.5 opacity-75">
              <Search className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden xl:inline">搜索</span>
            </span>
            <kbd className="font-mono-num text-[10px] opacity-60 hidden xl:inline">⌘K</kbd>
          </button>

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
            className={`${proUnlocked ? "ui-btn ui-btn-default" : "lg-btn lg-accent btn-beam"} h-9 px-3 sm:px-3.5 lg:px-4 text-xs whitespace-nowrap`}
          >
            <span>
              {proUnlocked ? (proTier === "team" ? "Team 已解锁" : "Pro 已解锁") : "Linyi Pro"}
            </span>
            {!proUnlocked && <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />}
          </Link>
        </div>
      </div>

      {mobileNavOpen && (
        <div
          className={`${isCatalogRoute ? "hidden md:block lg:hidden" : "lg:hidden"} px-4 py-3 space-y-2`}
          style={{
            background: "var(--bg-surface)",
            borderBottom: "1px solid var(--line-subtle)",
          }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
            {TOP_NAV.map((item) => {
              const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileNavOpen(false)}
                  className="tactile-ghost block px-3.5 py-2.5 rounded-[10px] text-xs font-medium"
                  style={{
                    color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div
            className="pt-2.5 flex items-center justify-between sm:hidden"
            style={{ borderTop: "1px solid var(--line-subtle)" }}
          >
            <span className="text-xs px-1" style={{ color: "var(--fg-secondary)" }}>
              外观主题
            </span>
            <SpringTabs
              layoutId="mobile-header-theme-pill"
              ariaLabel="移动端主题切换"
              size="sm"
              options={THEME_OPTIONS}
              value={themePref}
              onChange={setThemePref}
            />
          </div>
        </div>
      )}
    </header>
  );
}
