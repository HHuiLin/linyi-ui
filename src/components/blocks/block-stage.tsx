"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Monitor, Moon, RotateCcw, Smartphone, Sun, Tablet } from "lucide-react";
import { getCliCommand, type CatalogItem } from "@/data/catalog";
import type { ThemeMode } from "@/components/app-provider";
import { useApp } from "@/components/app-provider";
import { FrameSizer } from "@/components/blocks/frame-sizer";
import type { BlockViewport } from "@/components/blocks/frame-width";
import { MediaFrame } from "@/components/blocks/media-frame";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { CodeViewer } from "@/components/ui/code-viewer";
import { CopyButton } from "@/components/ui/copy-button";
import { ProBadge } from "@/components/ui/pro-badge";
import { SpringTabs } from "@/components/ui/spring-tabs";

import type { BlockStageSource } from "@/components/blocks/block-source";

type StageMode = "preview" | "code";

const MODE_OPTIONS = [
  { id: "preview" as const, label: "预览" },
  { id: "code" as const, label: "源码" },
];

const VIEWPORT_OPTIONS = [
  { id: "desktop" as const, label: "桌面", icon: <Monitor className="h-3.5 w-3.5" /> },
  { id: "tablet" as const, label: "平板 768", icon: <Tablet className="h-3.5 w-3.5" /> },
  { id: "mobile" as const, label: "手机 390", icon: <Smartphone className="h-3.5 w-3.5" /> },
];

export function BlockStage({ item, source }: { item: CatalogItem; source: BlockStageSource }) {
  const app = useApp();
  const [mode, setMode] = useState<StageMode>("preview");
  const [viewport, setViewport] = useState<BlockViewport>("desktop");
  const [theme, setTheme] = useState<ThemeMode>(app.theme);
  const [themeTouched, setThemeTouched] = useState(false);
  const [replay, setReplay] = useState(0);
  const [panelEnter, setPanelEnter] = useState(false);
  const modeSeen = useRef(mode);

  useEffect(() => {
    if (!themeTouched) setTheme(app.theme);
  }, [app.theme, themeTouched]);

  useEffect(() => {
    if (modeSeen.current === mode) return;
    modeSeen.current = mode;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPanelEnter(true);
    const id = window.setTimeout(() => setPanelEnter(false), 200);
    return () => window.clearTimeout(id);
  }, [mode]);

  const detailHref = `/components/blocks/${item.slug}`;
  const previewHref = `/preview/blocks/${item.slug}/?theme=${theme}&preset=xuan`;
  const cli = getCliCommand(item, "npm", "url");
  const locked = item.tier === "pro" || !source.componentCode;

  return (
    <article className="specimen-panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1.5 px-2 py-1.5 sm:flex-nowrap sm:px-3">
        <div className="mr-auto flex min-w-0 items-center gap-2">
          <span className="font-mono-num shrink-0 text-[11px]" style={{ color: "var(--fg-muted)" }}>
            {item.code}
          </span>
          <Link href={detailHref} className="truncate text-sm font-medium hover:underline">
            {item.name}
          </Link>
          {item.tier === "pro" ? (
            <ProBadge />
          ) : (
            <span
              className="font-mono-num shrink-0 rounded-[5px] px-1.5 py-[3px] text-[10px]"
              style={{ background: "var(--bg-well)", color: "var(--fg-secondary)" }}
            >
              免费
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <SpringTabs
            layoutId={`block-mode-${item.slug}`}
            ariaLabel="预览或源码"
            size="sm"
            options={MODE_OPTIONS}
            value={mode}
            onChange={setMode}
          />
          <SpringTabs
            layoutId={`block-viewport-${item.slug}`}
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

      <div
        className={mode === "preview" ? undefined : "hidden"}
        inert={mode === "preview" ? undefined : true}
        style={mode === "preview" && panelEnter ? { animation: "preview-in 180ms ease-out" } : undefined}
      >
        <FrameSizer viewport={viewport}>
          <div data-theme={theme} data-preset="xuan" className="min-w-0 bg-[var(--bg-canvas)]">
            {viewport === "desktop" ? (
              <div key={replay}>
                <CatalogPreview section="blocks" slug={item.slug} forcedTheme={theme} />
              </div>
            ) : (
              <MediaFrame title={`${item.name} 预览`} theme={theme}>
                <div key={replay}>
                  <CatalogPreview section="blocks" slug={item.slug} forcedTheme={theme} />
                </div>
              </MediaFrame>
            )}
          </div>
        </FrameSizer>
      </div>
      {mode === "preview" ? null : (
        <div
          className="min-w-0"
          style={{
            background: "var(--code-surface-bg, #141412)",
            color: "var(--code-surface-fg, #E6E4DC)",
            animation: panelEnter ? "preview-in 180ms ease-out" : undefined,
          }}
        >
          {locked ? (
            <div className="space-y-3 p-4">
              <p className="text-xs">下面是导出签名，不含实现。</p>
              <pre className="max-w-full overflow-x-auto whitespace-pre-wrap font-mono-num text-xs leading-relaxed">
                {source.previewSnippet || "签名随私有源一并提供。"}
              </pre>
              <p className="text-xs">
                完整实现需要授权。
                <Link href="/pricing" className="ml-1 underline underline-offset-2">
                  查看授权方案
                </Link>
                <Link href={detailHref} className="ml-3 underline underline-offset-2">
                  打开详情
                </Link>
              </p>
            </div>
          ) : (
            <>
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
              >
                <span className="font-mono-num min-w-0 truncate opacity-80">{source.targetPath}</span>
                <CopyButton text={source.componentCode} label="复制" toastMessage="已复制源码" />
              </div>
              <CodeViewer code={source.componentCode} />
              <div
                className="flex min-w-0 items-center gap-2 px-3 py-2"
                style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
              >
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono-num text-[11px]">
                  {cli}
                </code>
                <CopyButton text={cli} label="复制" toastMessage="已复制安装命令" />
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}
