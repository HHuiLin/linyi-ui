"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useApp, type ThemeMode } from "@/components/app-provider";
import { BlockPreviewSwitcher } from "@/components/blocks/block-preview-frame";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { SPRING_SNAPPY } from "@/lib/motion";

const SCENES = [
  { slug: "hero-showcase-scroll", label: "视差首屏" },
  { slug: "analytics-dashboard-block", label: "分析看板" },
  { slug: "agent-chat-shell", label: "对话工作台" },
  { slug: "oriental-exhibition-hero", label: "山水开场" },
] as const;

const SCENE_SLUGS = SCENES.map((scene) => scene.slug);

export function HomeBlocksShowcase() {
  const app = useApp();
  const [slug, setSlug] = useState<(typeof SCENES)[number]["slug"]>(SCENES[0].slug);
  const [theme, setTheme] = useState<ThemeMode>(app.theme);
  const [themeTouched, setThemeTouched] = useState(false);
  const [warm, setWarm] = useState<string | null>(null);

  useEffect(() => {
    if (!themeTouched) setTheme(app.theme);
  }, [app.theme, themeTouched]);

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-medium tracking-tight sm:text-[1.75rem]">区块</h2>
        <Link
          href="/blocks"
          className="text-sm"
          style={{ color: "var(--fg-secondary)" }}
          onPointerEnter={() => preloadRoutePreviews("/blocks")}
          onFocus={() => preloadRoutePreviews("/blocks")}
        >
          全部区块
        </Link>
      </div>

      <div className="specimen-panel min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-2 py-2 sm:px-3">
          <div role="tablist" aria-label="首页区块" className="flex min-w-0 flex-wrap gap-1">
            {SCENES.map((scene, index) => {
              const selected = scene.slug === slug;
              return (
                <button
                  key={scene.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setSlug(scene.slug)}
                  onPointerEnter={() => setWarm(scene.slug)}
                  onFocus={() => setWarm(scene.slug)}
                  onKeyDown={(event) => {
                    const next =
                      event.key === "ArrowRight"
                        ? SCENES[(index + 1) % SCENES.length]
                        : event.key === "ArrowLeft"
                          ? SCENES[(index - 1 + SCENES.length) % SCENES.length]
                          : event.key === "Home"
                            ? SCENES[0]
                            : event.key === "End"
                              ? SCENES[SCENES.length - 1]
                              : null;
                    if (!next) return;
                    event.preventDefault();
                    setSlug(next.slug);
                    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                    tabs?.[SCENES.findIndex((item) => item.slug === next.slug)]?.focus();
                  }}
                  className="relative h-8 rounded-full px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  style={{
                    color: selected ? "var(--fg-primary)" : "var(--fg-secondary)",
                    border: "1px solid var(--line-subtle)",
                    fontWeight: selected ? 500 : 400,
                  }}
                >
                  {selected && (
                    <motion.span
                      layoutId="home-block-scene"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full"
                      style={{ background: "var(--groove-bg)" }}
                    />
                  )}
                  <span className="relative">{scene.label}</span>
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-1">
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
          </div>
        </div>
        <BlockPreviewSwitcher
          slugs={SCENE_SLUGS}
          active={slug}
          warm={warm}
          titleFor={(id) => `${SCENES.find((scene) => scene.slug === id)?.label ?? "区块"} 预览`}
          theme={theme}
          preset="xuan"
        />
      </div>
    </section>
  );
}
