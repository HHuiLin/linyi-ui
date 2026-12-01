"use client";

import { useMemo, useState } from "react";
import { getItemsBySection, type BlockCategory, type ItemTier } from "@/data/catalog";
import { BlockStage } from "@/components/blocks/block-stage";
import type { BlockStageSource } from "@/components/blocks/block-source";
import { LazyStage } from "@/components/ui/lazy-stage";
import { SpringTabs } from "@/components/ui/spring-tabs";

type SceneId = "all" | BlockCategory;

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
    return [{ id: "all" as const, label: "全部" }, ...present];
  }, [blocks]);

  const [scene, setScene] = useState<SceneId>("all");
  const [tier, setTier] = useState<"all" | ItemTier>("all");

  const filtered = useMemo(() => {
    return blocks.filter((item) => {
      if (scene !== "all" && item.blockCategory !== scene) return false;
      if (tier !== "all" && item.tier !== tier) return false;
      return true;
    });
  }, [blocks, scene, tier]);

  const jumpTo = (slug: string) => {
    document.getElementById(`block-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          {blocks.length} 个区块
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
          {scenes.map((item) => {
            const active = scene === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScene(item.id)}
                className="h-8 rounded-full px-3 text-xs"
                style={{
                  background: active ? "var(--groove-bg)" : "transparent",
                  color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                  border: "1px solid var(--line-subtle)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[11.5rem_minmax(0,1fr)]">
        <div className="min-w-0">
          <label className="block lg:hidden">
            <span className="sr-only">跳到区块</span>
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
              <option value="">跳到区块</option>
              {filtered.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.code} {item.name}
                </option>
              ))}
            </select>
          </label>

          <nav aria-label="区块目录" className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto lg:block">
            <ul className="space-y-0.5">
              {filtered.map((item) => (
                <li key={item.slug}>
                  <a
                    href={`#block-${item.slug}`}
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
          {filtered.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--fg-secondary)" }}>
              没有符合的区块
            </p>
          ) : (
            filtered.map((item, index) => (
              <div key={item.slug} id={`block-${item.slug}`} className="scroll-mt-24">
                <LazyStage
                  eager={index < 2}
                  fallback={<div aria-hidden="true" className="min-h-[20rem]" />}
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}
