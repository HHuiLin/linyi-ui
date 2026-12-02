"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { getItemsBySection, type BlockCategory, type ItemTier } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { BlockStage } from "@/components/blocks/block-stage";
import { PageStage } from "@/components/blocks/page-stage";
import type { BlockStageSource } from "@/components/blocks/block-source";
import { LazyStage } from "@/components/ui/lazy-stage";
import { preloadPreview, preloadPage } from "@/components/previews/preload-preview";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { SPRING_SNAPPY } from "@/lib/motion";

type SceneId = "all" | BlockCategory | "pages";

const SCENE_LABEL: { id: BlockCategory; label: string }[] = [
  { id: "marketing", label: "营销" },
  { id: "saas", label: "SaaS" },
  { id: "ai", label: "AI" },
  { id: "oriental", label: "东方" },
];

const TIER_OPTIONS = [
  { id: "all" as const, label: "全部" },
  { id: "free" as const, label: "免费" },
  { id: "pro" as const, label: "Pro" },
];

export function BlocksShowcaseClient({
  sources,
}: {
  sources: Record<string, BlockStageSource>;
}) {
  const blocks = useMemo(() => getItemsBySection("blocks"), []);
  const scenes = useMemo(() => {
    const present = SCENE_LABEL.filter((scene) => blocks.some((item) => item.blockCategory === scene.id));
    return [{ id: "all" as const, label: "全部" }, ...present, { id: "pages" as const, label: "完整单页" }];
  }, [blocks]);

  const [scene, setScene] = useState<SceneId>("all");
  const [tier, setTier] = useState<"all" | ItemTier>("all");

  useEffect(() => {
    if (window.location.hash === "#pages") setScene("pages");
  }, []);

  const showPages = scene === "pages";
  const visiblePages = useMemo(() => {
    if (!showPages || tier === "free") return [];
    return PAGES.filter((page) => tier === "all" || page.tier === tier);
  }, [showPages, tier]);

  const filtered = useMemo(() => {
    if (showPages) return [];
    return blocks.filter((item) => {
      if (scene !== "all" && item.blockCategory !== scene) return false;
      if (tier !== "all" && item.tier !== tier) return false;
      return true;
    });
  }, [blocks, scene, showPages, tier]);

  const selectScene = (next: SceneId) => {
    setScene(next);
    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", next === "pages" ? `${base}#pages` : base);
  };

  const jumpTo = (slug: string) => {
    const prefix = showPages ? "page" : "block";
    document.getElementById(`${prefix}-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          {showPages ? `${PAGES.length} 套完整单页` : `${blocks.length} 个区块`}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">区块与整页</h1>
          <SpringTabs
            layoutId="blocks-tier"
            ariaLabel="权限筛选"
            size="sm"
            options={TIER_OPTIONS}
            value={tier}
            onChange={setTier}
          />
        </div>
        <div role="tablist" aria-label="场景" className="flex flex-wrap gap-1">
          {scenes.map((item, index) => {
            const active = scene === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectScene(item.id)}
                onKeyDown={(event) => {
                  const nextIndex =
                    event.key === "ArrowRight"
                      ? (index + 1) % scenes.length
                      : event.key === "ArrowLeft"
                        ? (index - 1 + scenes.length) % scenes.length
                        : event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? scenes.length - 1
                            : null;
                  if (nextIndex == null) return;
                  event.preventDefault();
                  selectScene(scenes[nextIndex].id);
                  const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                  tabs?.[nextIndex]?.focus();
                }}
                className="relative h-8 rounded-full px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-accent"
                style={{
                  color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                  border: "1px solid var(--line-subtle)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                {active ? (
                  <motion.span
                    layoutId="blocks-scene"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full"
                    style={{ background: "var(--groove-bg)" }}
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[11.5rem_minmax(0,1fr)]">
        <div className="min-w-0">
          <label className="block lg:hidden">
            <span className="sr-only">{showPages ? "跳到单页" : "跳到区块"}</span>
            <select
              className="h-control-md w-full rounded-full border px-3 text-xs"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--line-subtle)",
                color: "var(--fg-primary)",
              }}
              value=""
              onChange={(event) => {
                const slug = event.target.value;
                if (slug) jumpTo(slug);
              }}
            >
              <option value="">{showPages ? "跳到单页" : "跳到区块"}</option>
              {(showPages ? visiblePages : filtered).map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.code} {item.name}
                </option>
              ))}
            </select>
          </label>

          <nav aria-label={showPages ? "单页目录" : "区块目录"} className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto lg:block">
            <ul className="space-y-0.5">
              {(showPages ? visiblePages : filtered).map((item) => (
                <li key={item.slug}>
                  <a
                    href={showPages ? `#page-${item.slug}` : `#block-${item.slug}`}
                    className="flex min-h-8 items-baseline gap-2 rounded-[8px] px-2 py-1 text-xs hover:bg-[var(--bg-surface)]"
                    style={{ color: "var(--fg-secondary)" }}
                  >
                    <span className="font-mono-num shrink-0 text-[10px] opacity-70">{item.code}</span>
                    <span className="truncate">{item.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="min-w-0 space-y-8">
          {showPages && visiblePages.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--fg-secondary)" }}>
              没有符合的完整单页
            </p>
          ) : null}
          {!showPages && filtered.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--fg-secondary)" }}>
              没有符合的区块
            </p>
          ) : null}
          {showPages
            ? visiblePages.map((page, index) => (
                <div key={page.slug} id={`page-${page.slug}`} className="scroll-mt-24">
                  <LazyStage
                    eager={index < 1}
                    onApproach={() => preloadPage(page.slug)}
                    fallback={<div aria-hidden="true" className="min-h-[24rem]" />}
                    className="min-h-[24rem]"
                  >
                    <PageStage page={page} />
                  </LazyStage>
                </div>
              ))
            : null}
          {!showPages && blocks.map((item, index) => {
            const shown = filtered.some((entry) => entry.slug === item.slug);
            return (
              <div
                key={item.slug}
                id={shown ? `block-${item.slug}` : undefined}
                hidden={!shown}
                inert={shown ? undefined : true}
                className={shown ? "scroll-mt-24" : undefined}
              >
                <LazyStage
                  eager={index === 0}
                  onApproach={() => preloadPreview(item.section, item.slug)}
                  fallback={<div aria-hidden="true" className="min-h-[24rem]" />}
                  className="min-h-[24rem]"
                >
                  <BlockStage
                    item={item}
                    source={
                      sources[item.slug] ?? {
                        componentCode: "",
                        previewSnippet: "",
                        targetPath: "",
                      }
                    }
                  />
                </LazyStage>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
