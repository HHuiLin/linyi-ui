"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Sun, Moon, Monitor, X } from "lucide-react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { SidebarNav } from "./sidebar-nav";
import { ProBadge } from "./ui/pro-badge";
import { SpringTabs } from "./ui/spring-tabs";
import {
  useApp,
  type DensityMode,
  type ThemePreference,
  type ThemePreset,
} from "./app-provider";

const MOBILE_THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

const PRESET_OPTIONS = [
  { id: "xuan" as ThemePreset, label: "东方素宣" },
  { id: "neutral" as ThemePreset, label: "中性极简" },
] as const;

const DENSITY_OPTIONS = [
  { id: "compact" as DensityMode, label: "紧凑" },
  { id: "default" as DensityMode, label: "标准" },
  { id: "comfortable" as DensityMode, label: "宽松" },
] as const;

export function ComponentsShell({ children }: { children: React.ReactNode }) {
  const {
    mobileNavOpen,
    setMobileNavOpen,
    proUnlocked,
    themePref,
    setThemePref,
    preset,
    setPreset,
    density,
    setDensity,
  } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      {/* Mobile Slide-Over Sidebar Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="移动端组件目录"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[var(--z-modal)] md:hidden flex"
            style={{ background: "rgba(14,14,13,0.45)" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileNavOpen(false);
            }}
          >
            <motion.aside
              aria-label="移动端组件目录"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={SPRING_SNAPPY}
              className="w-72 max-w-[82vw] h-full p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] overflow-y-auto no-scrollbar overscroll-contain flex flex-col justify-between gap-4"
              style={{ background: "var(--bg-canvas)", borderRight: "1px solid var(--line-subtle)" }}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold">目录</span>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="ui-btn ui-btn-ghost w-8 h-8"
                    aria-label="关闭目录"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <SidebarNav scope="mobile" onNavigate={() => setMobileNavOpen(false)} />
              </div>

              <div
                className="pt-3 sm:hidden space-y-2.5"
                style={{ borderTop: "1px solid var(--line-subtle)" }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    主题
                  </span>
                  <SpringTabs
                    layoutId="drawer-theme-pill"
                    ariaLabel="抽屉主题切换"
                    size="sm"
                    options={MOBILE_THEME_OPTIONS}
                    value={themePref}
                    onChange={setThemePref}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    预设
                  </span>
                  <SpringTabs
                    layoutId="drawer-preset-pill"
                    ariaLabel="抽屉主题预设切换"
                    size="sm"
                    options={PRESET_OPTIONS}
                    value={preset}
                    onChange={setPreset}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    密度
                  </span>
                  <SpringTabs
                    layoutId="drawer-density-pill"
                    ariaLabel="抽屉信息密度切换"
                    size="sm"
                    options={DENSITY_OPTIONS}
                    value={density}
                    onChange={setDensity}
                  />
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Column Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_260px] gap-6 xl:gap-8 items-start">
        <aside
          aria-label="侧边组件目录"
          className="hidden md:block sticky top-[76px] max-h-[calc(100vh-88px)] supports-[height:100dvh]:max-h-[calc(100dvh-88px)] overflow-y-auto no-scrollbar overscroll-contain pr-1"
        >
          <SidebarNav scope="desktop" />
        </aside>

        <main className="min-w-0">{children}</main>

        <aside aria-label="快捷与 Pro 信息" className="hidden xl:block sticky top-[76px] space-y-4">
          <div
            data-theme="obsidian"
            className="rounded-[18px] p-4 space-y-3"
            style={{
              background: "var(--bg-surface)",
              color: "var(--fg-primary)",
              border: "1px solid var(--line-strong)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-2">
                <span>Linyi</span>
                <ProBadge />
              </span>
              <span className="font-mono-num text-sm font-semibold">¥399 起</span>
            </div>
            <p className="text-[11px] leading-relaxed opacity-75">
              包含全部 Pro 光学动效、东方雅集、AI 代理与业务区块源码及 4 套整站模板。
            </p>
            <div className="space-y-2">
              <Link href="/pricing" className="ui-btn ui-btn-accent w-full py-2.5 text-xs">
                <span>{proUnlocked ? "管理 Pro 授权" : "定价与授权"}</span>
              </Link>
              <Link href="/pro" className="ui-btn ui-btn-default w-full py-2 text-[11px]">
                <span>全部 Pro 组件</span>
              </Link>
            </div>
          </div>

          {/* 主题预设与信息密度快捷切换卡 */}
          <div
            className="rounded-[18px] p-4 space-y-3 text-xs"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--line-subtle)" }}
          >
            <div className="font-medium">外观预设</div>
            <div className="space-y-1.5">
              <div className="text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                主题风格
              </div>
              <SpringTabs
                layoutId="rail-preset-pill"
                ariaLabel="侧栏主题预设"
                size="sm"
                fullWidth
                options={PRESET_OPTIONS}
                value={preset}
                onChange={setPreset}
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                信息密度
              </div>
              <SpringTabs
                layoutId="rail-density-pill"
                ariaLabel="侧栏信息密度"
                size="sm"
                fullWidth
                options={DENSITY_OPTIONS}
                value={density}
                onChange={setDensity}
              />
            </div>
          </div>

          <div
            className="rounded-[18px] p-4 space-y-2.5 text-xs"
            style={{ background: "var(--bg-surface)", border: "1px solid var(--line-subtle)" }}
          >
            <div className="font-medium">快捷键</div>
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--fg-secondary)" }}>
              <span>全局搜索</span>
              <kbd className="font-mono-num px-1.5 py-0.5 rounded" style={{ background: "var(--bg-well)" }}>
                ⌘K
              </kbd>
            </div>
            <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--fg-secondary)" }}>
              <span>演播态录屏</span>
              <kbd className="font-mono-num px-1.5 py-0.5 rounded" style={{ background: "var(--bg-well)" }}>
                P
              </kbd>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
