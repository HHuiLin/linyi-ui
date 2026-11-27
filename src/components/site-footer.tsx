"use client";

import Link from "next/link";
import { Sun, Moon, Monitor } from "lucide-react";
import { getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { SpringTabs } from "./ui/spring-tabs";
import { useApp, type ThemePreference } from "./app-provider";
import { FooterKeycaps } from "./home/footer-keycaps";

const FOOTER_THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

export function SiteFooter({
  maxWidthClass = "max-w-[1160px]",
  showKeycaps = false,
}: {
  maxWidthClass?: string;
  showKeycaps?: boolean;
}) {
  const { themePref, setThemePref } = useApp();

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

          <p className="text-xs leading-relaxed max-w-[260px]" style={{ color: "var(--fg-secondary)" }}>
            光学液态玻璃、东方雅集材质与 AI 代理 React 组件库。支持源码复制与 CLI 一键安装。
          </p>

          <div className="pt-0.5">
            <SpringTabs
              layoutId="footer-theme-pill"
              ariaLabel="页脚主题切换"
              variant="icon"
              options={FOOTER_THEME_OPTIONS}
              value={themePref}
              onChange={setThemePref}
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
            <Link href="/components/ui" className="hover:text-[var(--fg-primary)] transition-colors">
              基础原语 ({uiCount})
            </Link>
            <Link href="/components/motion" className="hover:text-[var(--fg-primary)] transition-colors">
              动效组件 ({motionCount})
            </Link>
            <Link href="/components/oriental" className="hover:text-[var(--fg-primary)] transition-colors">
              东方雅集 ({orientalCount})
            </Link>
            <Link href="/components/agents" className="hover:text-[var(--fg-primary)] transition-colors">
              AI 代理 ({agentCount})
            </Link>
            <Link href="/components/blocks" className="hover:text-[var(--fg-primary)] transition-colors">
              业务区块 ({blockCount})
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
            <a href="/r/registry.json" className="hover:text-[var(--fg-primary)] transition-colors">
              registry.json
            </a>
            <a href="/r/linyi-theme.json" className="hover:text-[var(--fg-primary)] transition-colors">
              linyi-theme.json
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
            <Link href="/components/oriental/cinnabar-seal" className="hover:text-[var(--fg-primary)] transition-colors">
              宣纸朱砂印鉴
            </Link>
            <Link href="/components/motion/liquid-glass-lens" className="hover:text-[var(--fg-primary)] transition-colors">
              WebGL 折射透镜
            </Link>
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
