"use client";

import Link from "next/link";
import { SidebarNav } from "./sidebar-nav";
import { ProBadge } from "./ui/pro-badge";
import { SpringTabs } from "./ui/spring-tabs";
import { useApp, type ThemePreset } from "./app-provider";
import { kitFrom, yuan } from "@/data/pricing";

const PRESET_OPTIONS = [
  { id: "xuan" as ThemePreset, label: "东方素宣" },
  { id: "neutral" as ThemePreset, label: "中性极简" },
] as const;

export function ComponentsShell({ children }: { children: React.ReactNode }) {
  const { proUnlocked, preset, setPreset } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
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
              <span className="font-mono-num text-sm font-semibold">{yuan(kitFrom)} 起</span>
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

          {/* 主题预设 */}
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
