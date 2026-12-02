"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Monitor, Moon, RotateCcw, Smartphone, Sun, Tablet } from "lucide-react";
import type { PageItem } from "@/data/pages";
import type { ThemeMode } from "@/components/app-provider";
import { useApp } from "@/components/app-provider";
import { FrameSizer } from "@/components/blocks/frame-sizer";
import type { BlockViewport } from "@/components/blocks/frame-width";
import { MediaFrame } from "@/components/blocks/media-frame";
import { PageRenderer } from "@/components/pages/page-renderer";
import { preloadPage } from "@/components/previews/preload-preview";
import { ProBadge } from "@/components/ui/pro-badge";
import { SpringTabs } from "@/components/ui/spring-tabs";

const VIEWPORT_OPTIONS = [
  { id: "desktop" as const, label: "桌面", icon: <Monitor className="h-3.5 w-3.5" /> },
  { id: "tablet" as const, label: "平板 768", icon: <Tablet className="h-3.5 w-3.5" /> },
  { id: "mobile" as const, label: "手机 390", icon: <Smartphone className="h-3.5 w-3.5" /> },
];

export function PageStage({ page }: { page: PageItem }) {
  const app = useApp();
  const [viewport, setViewport] = useState<BlockViewport>("desktop");
  const [theme, setTheme] = useState<ThemeMode>(app.theme);
  const [themeTouched, setThemeTouched] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    if (!themeTouched) setTheme(app.theme);
  }, [app.theme, themeTouched]);

  const detailHref = `/pages/${page.slug}`;
  const previewHref = `/preview/pages/${page.slug}/?theme=${theme}&preset=xuan`;

  return (
    <article className="specimen-panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1.5 px-2 py-1.5 sm:flex-nowrap sm:px-3">
        <div className="mr-auto flex min-w-0 items-center gap-2">
          <span className="font-mono-num shrink-0 text-[11px]" style={{ color: "var(--fg-muted)" }}>
            {page.code}
          </span>
          <Link
            href={detailHref}
            className="truncate text-sm font-medium hover:underline"
            onPointerEnter={() => preloadPage(page.slug)}
            onFocus={() => preloadPage(page.slug)}
          >
            {page.name}
          </Link>
          <ProBadge />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <SpringTabs
            layoutId={`page-viewport-${page.slug}`}
            ariaLabel="视口宽度"
            variant="icon"
            size="sm"
            options={VIEWPORT_OPTIONS}
            value={viewport}
            onChange={setViewport}
          />
          <button
            type="button"
            className="ui-btn ui-btn-ghost h-7 w-7"
            aria-label={theme === "paper" ? "切换为深色" : "切换为浅色"}
            onClick={() => {
              setThemeTouched(true);
              setTheme((prev) => (prev === "paper" ? "obsidian" : "paper"));
            }}
          >
            {theme === "paper" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            className="ui-btn ui-btn-ghost h-7 w-7"
            aria-label="重播入场动效"
            onClick={() => setReplay((n) => n + 1)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <a
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            className="ui-btn ui-btn-ghost h-7 w-7"
            aria-label="在新窗口打开全屏预览"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <FrameSizer viewport={viewport}>
        <div data-theme={theme} data-preset="xuan" className="min-h-[24rem] min-w-0 bg-[var(--bg-canvas)]">
          {viewport === "desktop" ? (
            <div key={replay}>
              <PageRenderer slug={page.slug} />
            </div>
          ) : (
            <MediaFrame title={`${page.name} 预览`} theme={theme}>
              <div key={replay}>
                <PageRenderer slug={page.slug} />
              </div>
            </MediaFrame>
          )}
        </div>
      </FrameSizer>
    </article>
  );
}
