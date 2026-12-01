"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useApp, type ThemeMode, type ThemePreset } from "@/components/app-provider";
import { BlockPreviewFrame } from "@/components/blocks/block-preview-frame";
import { SpringTabs } from "@/components/ui/spring-tabs";

const SCENES = [
  { slug: "hero-split", label: "双栏首屏" },
  { slug: "data-table", label: "数据表格" },
  { slug: "ai-workspace", label: "AI 对话工作台" },
  { slug: "feature-bento", label: "特性网格" },
] as const;

const PRESET_OPTIONS = [
  { id: "xuan" as const, label: "东方素宣" },
  { id: "neutral" as const, label: "中性极简" },
];

export function HomeBlocksShowcase() {
  const app = useApp();
  const [slug, setSlug] = useState<(typeof SCENES)[number]["slug"]>(SCENES[0].slug);
  const [theme, setTheme] = useState<ThemeMode>(app.theme);
  const [preset, setPreset] = useState<ThemePreset>(app.preset);
  const [themeTouched, setThemeTouched] = useState(false);
  const [presetTouched, setPresetTouched] = useState(false);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    if (!themeTouched) setTheme(app.theme);
  }, [app.theme, themeTouched]);

  useEffect(() => {
    if (!presetTouched) setPreset(app.preset);
  }, [app.preset, presetTouched]);

  const active = SCENES.find((scene) => scene.slug === slug) ?? SCENES[0];

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-medium tracking-tight sm:text-[1.75rem]">区块</h2>
        <Link href="/blocks" className="text-sm" style={{ color: "var(--fg-secondary)" }}>
          全部区块
        </Link>
      </div>

      <div className="specimen-panel min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-2 py-2 sm:px-3">
          <div role="tablist" aria-label="首页区块" className="flex min-w-0 flex-wrap gap-1">
            {SCENES.map((scene) => {
              const selected = scene.slug === slug;
              return (
                <button
                  key={scene.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setSlug(scene.slug);
                    setReplay((n) => n + 1);
                  }}
                  className="h-8 rounded-full px-3 text-xs"
                  style={{
                    background: selected ? "var(--groove-bg)" : "transparent",
                    color: selected ? "var(--fg-primary)" : "var(--fg-secondary)",
                    border: "1px solid var(--line-subtle)",
                    fontWeight: selected ? 500 : 400,
                  }}
                >
                  {scene.label}
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <SpringTabs
              layoutId="home-block-preset"
              ariaLabel="主题预设"
              size="sm"
              options={PRESET_OPTIONS}
              value={preset}
              onChange={(next) => {
                setPresetTouched(true);
                setPreset(next);
              }}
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
          </div>
        </div>
        <BlockPreviewFrame
          slug={active.slug}
          title={`${active.label} 预览`}
          theme={theme}
          preset={preset}
          replay={replay}
        />
      </div>
    </section>
  );
}
