"use client";

import Link from "next/link";
import { Sun, Moon, Monitor } from "lucide-react";
import { getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { SpringTabs } from "./ui/spring-tabs";
import { useApp, type ThemePreference } from "./app-provider";

const FOOTER_THEME_OPTIONS = [
  { id: "paper" as ThemePreference, label: "浅色", icon: <Sun className="w-3.5 h-3.5" /> },
  { id: "obsidian" as ThemePreference, label: "深色", icon: <Moon className="w-3.5 h-3.5" /> },
  { id: "system" as ThemePreference, label: "系统", icon: <Monitor className="w-3.5 h-3.5" /> },
] as const;

export function SiteFooter({ maxWidthClass = "max-w-[1160px]" }: { maxWidthClass?: string }) {
  const { themePref, setThemePref } = useApp();

  const uiItems = getItemsBySection("ui");
  const motionItems = getItemsBySection("motion");
  const orientalItems = getItemsBySection("oriental");
  const agentItems = getItemsBySection("agents");
  const blockItems = getItemsBySection("blocks");

  return (
    <footer
      className={`${maxWidthClass} mx-auto px-4 sm:px-6 pt-12 pb-16`}
      style={{ borderTop: "1px solid var(--line-subtle)" }}
    >
      <div className="grid grid-cols-2 md:grid-cols-12 gap-8 text-xs">
        {/* Brand + Theme + Registry Links */}
        <div className="col-span-2 md:col-span-4 space-y-4">
          <div className="flex items-center gap-2.5">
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
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <SpringTabs
              layoutId="footer-theme-pill"
              ariaLabel="页脚主题切换"
              variant="icon"
              options={FOOTER_THEME_OPTIONS}
              value={themePref}
              onChange={setThemePref}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono-num text-[11px]" style={{ color: "var(--fg-secondary)" }}>
            <a href="/llms.txt" className="hover:underline">
              llms.txt
            </a>
            <a href="/r/registry.json" className="hover:underline">
              registry.json
            </a>
            <a href="/r/linyi-theme.json" className="hover:underline">
              linyi-theme.json
            </a>
          </div>

          <div className="font-mono-num text-[11px]" style={{ color: "var(--fg-muted)" }}>
            © 2026 Linyi UI
          </div>
        </div>

        {/* Column 1: UI Primitives */}
        <div className="md:col-span-2 space-y-2.5">
          <div className="font-medium">基础 ({uiItems.length})</div>
          <div className="flex flex-col gap-1.5" style={{ color: "var(--fg-secondary)" }}>
            {uiItems.slice(0, 6).map((i) => (
              <Link key={i.slug} href={`/components/ui/${i.slug}`} className="py-0.5 hover:underline">
                {i.name}
              </Link>
            ))}
            <Link href="/components/ui" className="font-mono-num text-[11px] pt-1" style={{ color: "var(--accent)" }}>
              全部 ({uiItems.length}) →
            </Link>
          </div>
        </div>

        {/* Column 2: Motion */}
        <div className="md:col-span-2 space-y-2.5">
          <div className="font-medium">组件 ({motionItems.length})</div>
          <div className="flex flex-col gap-1.5" style={{ color: "var(--fg-secondary)" }}>
            {motionItems.slice(0, 6).map((i) => (
              <Link key={i.slug} href={`/components/motion/${i.slug}`} className="py-0.5 hover:underline">
                {i.name}
              </Link>
            ))}
            <Link href="/components/motion" className="font-mono-num text-[11px] pt-1" style={{ color: "var(--accent)" }}>
              全部 ({motionItems.length}) →
            </Link>
          </div>
        </div>

        {/* Column 3: Agents */}
        <div className="md:col-span-2 space-y-2.5">
          <div className="font-medium">AI 代理 ({agentItems.length})</div>
          <div className="flex flex-col gap-1.5" style={{ color: "var(--fg-secondary)" }}>
            {agentItems.slice(0, 6).map((i) => (
              <Link key={i.slug} href={`/components/agents/${i.slug}`} className="py-0.5 hover:underline">
                {i.name}
              </Link>
            ))}
            <Link href="/components/agents" className="font-mono-num text-[11px] pt-1" style={{ color: "var(--accent)" }}>
              全部 ({agentItems.length}) →
            </Link>
          </div>
        </div>

        {/* Column 4: Oriental, Blocks & Pro */}
        <div className="md:col-span-2 space-y-2.5">
          <div className="font-medium">东方雅集与授权</div>
          <div className="flex flex-col gap-1.5" style={{ color: "var(--fg-secondary)" }}>
            <Link href="/components/oriental" className="py-0.5 font-medium hover:underline" style={{ color: "var(--accent)" }}>
              东方雅集 ({orientalItems.length})
            </Link>
            {orientalItems.slice(0, 3).map((i) => (
              <Link key={i.slug} href={`/components/oriental/${i.slug}`} className="py-0.5 hover:underline">
                {i.name}
              </Link>
            ))}
            <Link href="/components/blocks" className="py-0.5 hover:underline">
              全部区块 ({blockItems.length})
            </Link>
            <Link href="/templates" className="py-0.5 hover:underline">
              完整模板 ({TEMPLATES.length})
            </Link>
            <Link href="/pro" className="py-0.5 font-medium hover:underline" style={{ color: "var(--fg-primary)" }}>
              Linyi Pro 概览
            </Link>
            <Link href="/pricing" className="py-0.5 font-medium hover:underline" style={{ color: "var(--accent)" }}>
              定价与激活 →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
