"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { useApp, type ThemeMode } from "@/components/app-provider";
import { BlockPreviewSwitcher } from "@/components/blocks/block-preview-frame";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface BlockScene {
  slug: string;
  label: string;
}

export interface BlockSceneShowcaseProps {
  scenes: readonly BlockScene[];
  /** 标签列表的读屏名字 */
  ariaLabel: string;
  /** 选中底块的共享布局 id，同页多个预览窗时各自不同 */
  layoutId: string;
  /** 窗下一行说明，跟着当前标签变；不传就不渲染 */
  caption?: (scene: BlockScene) => React.ReactNode;
  /** 进入视口才挂第一个 iframe，之前是同高占位 */
  deferUntilVisible?: boolean;
}

const PLACEHOLDER_HEIGHT = 480;

/** 标签切换的多区块预览窗：每块只加载一次，切换时叠放淡入，可切浅深 */
export function BlockSceneShowcase({
  scenes,
  ariaLabel,
  layoutId,
  caption,
  deferUntilVisible = false,
}: BlockSceneShowcaseProps) {
  const app = useApp();
  const [slug, setSlug] = useState(scenes[0]?.slug ?? "");
  const [theme, setTheme] = useState<ThemeMode>(app.theme);
  const [themeTouched, setThemeTouched] = useState(false);
  const [warm, setWarm] = useState<string | null>(null);
  const [visible, setVisible] = useState(!deferUntilVisible);
  const stageRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const tabId = (sceneSlug: string) => `${baseId}-tab-${sceneSlug}`;

  useEffect(() => {
    if (!themeTouched) setTheme(app.theme);
  }, [app.theme, themeTouched]);

  useEffect(() => {
    if (visible) return;
    const el = stageRef.current;
    if (!el) return;
    // 不支持 IntersectionObserver 的浏览器直接挂预览，不让占位一直空着
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const current = scenes.find((scene) => scene.slug === slug) ?? scenes[0];
  const slugs = scenes.map((scene) => scene.slug);

  return (
    <div className="specimen-panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-2 py-2 sm:px-3">
        <div role="tablist" aria-label={ariaLabel} className="flex min-w-0 flex-wrap gap-1">
          {scenes.map((scene, index) => {
            const selected = scene.slug === slug;
            return (
              <button
                key={scene.slug}
                id={tabId(scene.slug)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setSlug(scene.slug)}
                onPointerEnter={() => setWarm(scene.slug)}
                onFocus={() => setWarm(scene.slug)}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? scenes[(index + 1) % scenes.length]
                      : event.key === "ArrowLeft"
                        ? scenes[(index - 1 + scenes.length) % scenes.length]
                        : event.key === "Home"
                          ? scenes[0]
                          : event.key === "End"
                            ? scenes[scenes.length - 1]
                            : null;
                  if (!next) return;
                  event.preventDefault();
                  setSlug(next.slug);
                  const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                  tabs?.[scenes.findIndex((item) => item.slug === next.slug)]?.focus();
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
                    layoutId={layoutId}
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
      <div ref={stageRef} id={panelId} role="tabpanel" aria-labelledby={current ? tabId(current.slug) : undefined}>
        {visible ? (
          <BlockPreviewSwitcher
            slugs={slugs}
            active={slug}
            warm={warm}
            titleFor={(id) => `${scenes.find((scene) => scene.slug === id)?.label ?? "区块"} 预览`}
            theme={theme}
            preset="xuan"
          />
        ) : (
          <div aria-hidden="true" className="w-full bg-canvas" style={{ height: PLACEHOLDER_HEIGHT }} />
        )}
      </div>
      {caption && current ? (
        <div className="border-t border-line px-3 py-2 text-xs text-fg-secondary">{caption(current)}</div>
      ) : null}
    </div>
  );
}
