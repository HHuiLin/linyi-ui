"use client";

import Link from "next/link";
import { Sun, Moon, Monitor } from "lucide-react";
import { CATALOG_ITEMS, SECTION_META, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { SpringTabs } from "./ui/spring-tabs";
import { useApp, type ThemePreference, type ThemePreset } from "./app-provider";
import { FooterKeycaps } from "./home/footer-keycaps";

const FOOTER_THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

const FOOTER_PRESET_OPTIONS = [
  { id: "xuan" as ThemePreset, label: "素宣" },
  { id: "neutral" as ThemePreset, label: "中性" },
] as const;

export function SiteFooter({
  maxWidthClass = "max-w-[1160px]",
  showKeycaps = false,
}: {
  maxWidthClass?: string;
  showKeycaps?: boolean;
}) {
  const { themePref, setThemePref, preset, setPreset } = useApp();

  const uiCount = getItemsBySection("ui").length;
  const motionCount = getItemsBySection("motion").length;
  const orientalCount = getItemsBySection("oriental").length;
  const agentCount = getItemsBySection("agents").length;
  const blockCount = getItemsBySection("blocks").length;

  return (
    <footer
      className={`${maxWidthClass} mx-auto px-4 sm:px-6 pt-14 pb-[max(3rem,calc(env(safe-area-inset-bottom)+1.5rem))]`}
      style={{ borderTop: "1px solid var(--line-subtle)" }}
    >
      {/* 5-Column Directory */}
      <div className="grid grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))] gap-8 pb-10 text-xs">
        {/* Brand Column */}
        <div className="col-span-2 lg:col-span-1 space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-[9px] flex items-center justify-center flex-shrink-0"
              style={{ background: "var(--bg-inverse)", color: "var(--fg-inverse)" }}
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 2.5V11.5H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
                <circle cx="10.2" cy="3.8" r="1.8" style={{ fill: "var(--accent)" }} />
              </svg>
            </span>
            <span className="font-semibold text-sm tracking-tight">Linyi UI</span>
          </Link>

          <p className="text-xs leading-relaxed max-w-[270px]" style={{ color: "var(--fg-secondary)" }}>
            基于 Base UI、Tailwind CSS v4 与 Motion 构建，覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持四套主题预设与原生 MCP 接入。
          </p>

          <div className="pt-0.5 flex flex-wrap items-center gap-2">
            <SpringTabs
              layoutId="footer-theme-pill"
              ariaLabel="页脚主题切换"
              variant="icon"
              options={FOOTER_THEME_OPTIONS}
              value={themePref}
              onChange={setThemePref}
            />
            <SpringTabs
              layoutId="footer-preset-pill"
              ariaLabel="页脚主题预设切换"
              size="sm"
              options={FOOTER_PRESET_OPTIONS}
              value={preset}
              onChange={setPreset}
            />
          </div>
        </div>

        {/* Column 1: Library */}
        <div className="space-y-3">
          <div
            className="font-mono-num text-[11px] uppercase tracking-[0.08em] font-medium"
            style={{ color: "var(--fg-muted)" }}
          >
            组件库
          </div>
          <div className="flex flex-col items-start gap-0 [&>a]:inline-flex [&>a]:min-h-7 [&>a]:items-center" style={{ color: "var(--fg-secondary)" }}>
            <Link
              href="/components"
              onMouseEnter={() => preloadRoutePreviews("/components")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              全部组件 ({CATALOG_ITEMS.length})
            </Link>
            <Link
              href="/components/ui"
              onMouseEnter={() => preloadRoutePreviews("/components/ui")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              {SECTION_META.ui.label} ({uiCount})
            </Link>
            <Link
              href="/components/motion"
              onMouseEnter={() => preloadRoutePreviews("/components/motion")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              {SECTION_META.motion.label} ({motionCount})
            </Link>
            <Link
              href="/components/oriental"
              onMouseEnter={() => preloadRoutePreviews("/components/oriental")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              {SECTION_META.oriental.label} ({orientalCount})
            </Link>
            <Link
              href="/components/agents"
              onMouseEnter={() => preloadRoutePreviews("/components/agents")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              {SECTION_META.agents.label} ({agentCount})
            </Link>
            <Link
              href="/components/blocks"
              onMouseEnter={() => preloadRoutePreviews("/components/blocks")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              {SECTION_META.blocks.label} ({blockCount})
            </Link>
            <Link
              href="/charts"
              onMouseEnter={() => preloadRoutePreviews("/charts")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              数据图表 (5)
            </Link>
            <Link
              href="/sounds"
              onMouseEnter={() => preloadRoutePreviews("/sounds")}
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              交互音效 (11)
            </Link>
          </div>
        </div>

        {/* Column 2: Templates */}
        <div className="space-y-3">
          <div
            className="font-mono-num text-[11px] uppercase tracking-[0.08em] font-medium"
            style={{ color: "var(--fg-muted)" }}
          >
            整站模板
          </div>
          <div className="flex flex-col items-start gap-0 [&>a]:inline-flex [&>a]:min-h-7 [&>a]:items-center" style={{ color: "var(--fg-secondary)" }}>
            {TEMPLATES.map((tpl) => (
              <Link
                key={tpl.slug}
                href={`/templates/${tpl.slug}`}
                className="hover:text-[var(--fg-primary)] transition-colors"
              >
                {tpl.name}
              </Link>
            ))}
            <Link href="/templates" className="hover:text-[var(--fg-primary)] transition-colors">
              全部模板 →
            </Link>
          </div>
        </div>

        {/* Column 3: For Agents */}
        <div className="space-y-3">
          <div
            className="font-mono-num text-[11px] uppercase tracking-[0.08em] font-medium"
            style={{ color: "var(--fg-muted)" }}
          >
            代理与索引
          </div>
          <div className="flex flex-col items-start gap-0 [&>a]:inline-flex [&>a]:min-h-7 [&>a]:items-center" style={{ color: "var(--fg-secondary)" }}>
            <a href="/llms.txt" className="hover:text-[var(--fg-primary)] transition-colors">
              llms.txt
            </a>
            <a href="/llms-full.txt" className="hover:text-[var(--fg-primary)] transition-colors">
              llms-full.txt
            </a>
            <a href="/AGENTS.md" className="hover:text-[var(--fg-primary)] transition-colors">
              AGENTS.md
            </a>
            <a href="/r/registry.json" className="hover:text-[var(--fg-primary)] transition-colors">
              registry.json
            </a>
            <a href="/r/registry-api.json" className="hover:text-[var(--fg-primary)] transition-colors">
              registry-api.json
            </a>
            <a href="/r/linyi-theme.json" className="hover:text-[var(--fg-primary)] transition-colors">
              linyi-theme.json
            </a>
            <a
              href="https://github.com/HHuiLin/linyi-ui/tree/main/packages/mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              原生 MCP 服务
            </a>
          </div>
        </div>

        {/* Column 4: License & Pro */}
        <div className="space-y-3">
          <div
            className="font-mono-num text-[11px] uppercase tracking-[0.08em] font-medium"
            style={{ color: "var(--fg-muted)" }}
          >
            授权与版本
          </div>
          <div className="flex flex-col items-start gap-0 [&>a]:inline-flex [&>a]:min-h-7 [&>a]:items-center" style={{ color: "var(--fg-secondary)" }}>
            <Link href="/pro" className="hover:text-[var(--fg-primary)] transition-colors">
              Linyi Pro 概览
            </Link>
            <Link href="/pricing" className="hover:text-[var(--fg-primary)] transition-colors">
              定价与团队席位
            </Link>
            <Link href="/templates" className="hover:text-[var(--fg-primary)] transition-colors">
              整站模板授权
            </Link>
            <a
              href="https://github.com/HHuiLin/linyi-ui"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--fg-primary)] transition-colors"
            >
              GitHub 开源仓库
            </a>
          </div>
        </div>
      </div>

      {/* Legal & Registry Sub-bar */}
      <div
        className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        style={{
          borderTop: "1px solid var(--line-subtle)",
          color: "var(--fg-muted)",
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-[11px]">
          <span>© 2026 Linyi UI</span>
          <span>MIT 开源基础库</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-[11px]">
          <span>Base UI · Tailwind CSS v4 · Motion</span>
        </div>
      </div>

      {/* Interactive Mechanical Keycaps */}
      {showKeycaps && <FooterKeycaps />}
    </footer>
  );
}
