"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { StickyScrollReveal, type StickyScrollItem } from "@/registry/motion/sticky-scroll-reveal/component";

export interface StoryFeature {
  id: string;
  title: string;
  description: React.ReactNode;
  /** 右侧吸顶面板的内容，可放可操作的界面 */
  visual: React.ReactNode;
  /** 描述下方的要点 */
  points?: string[];
  /** 章节导航里显示在标题前的图标 */
  icon?: React.ReactNode;
}

export interface FeatureScrollStoryProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** 标题标签层级，默认 h2 */
  headingAs?: "h2" | "h3";
  /** 产品能力分节，建议 4 段 */
  features: StoryFeature[];
  /** 受控：当前高亮的分节 */
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  /** 滚动容器；不传时跟随页面滚动 */
  container?: React.RefObject<HTMLElement | null>;
  /** 每段最小高度，决定滚动多远切换一次，默认 20rem */
  stepHeight?: string;
  /** 吸顶面板距离顶部的距离，默认 1.5rem */
  stickyTop?: string;
  /** 显示章节导航，点击滚动到对应分节，默认开启 */
  showIndex?: boolean;
}

/**
 * 吸顶特性叙事节：组合 sticky-scroll-reveal，左侧分节随滚动前进，右侧面板吸顶切换。
 * 顶部章节导航可点击定位，当前分节同步高亮；窄屏时每段直接带上自己的面板。
 */
export function FeatureScrollStory({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
  features,
  activeId,
  defaultActiveId,
  onActiveChange,
  container,
  stepHeight = "20rem",
  stickyTop = "1.5rem",
  showIndex = true,
  className,
  ...props
}: FeatureScrollStoryProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [innerActive, setInnerActive] = React.useState(defaultActiveId ?? features[0]?.id ?? "");
  const current = activeId ?? innerActive;

  const select = React.useCallback(
    (id: string) => {
      if (activeId === undefined) setInnerActive(id);
      onActiveChange?.(id);
    },
    [activeId, onActiveChange]
  );

  const items = React.useMemo<StickyScrollItem[]>(
    () =>
      features.map((f) => ({
        id: f.id,
        title: f.title,
        visual: f.visual,
        description: (
          <div data-story-id={f.id} className="space-y-3">
            <div>{f.description}</div>
            {f.points && f.points.length > 0 && (
              <ul className="space-y-1.5">
                {f.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] text-fg-secondary">
                    <span aria-hidden="true" className="mt-[0.45rem] size-1 shrink-0 rounded-pill bg-accent" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ),
      })),
    [features]
  );

  const scrollToFeature = (id: string) => {
    select(id);
    const section = rootRef.current?.querySelector(`[data-story-id="${id}"]`)?.closest("section");
    if (!section) return;
    const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
    const rect = section.getBoundingClientRect();
    const box = container?.current;
    if (box) {
      const frame = box.getBoundingClientRect();
      box.scrollTo({ top: box.scrollTop + rect.top - frame.top - (box.clientHeight - rect.height) / 2, behavior });
    } else {
      window.scrollTo({ top: window.scrollY + rect.top - (window.innerHeight - rect.height) / 2, behavior });
    }
  };

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div ref={rootRef} className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        {(eyebrow || title || description) && (
          <header className="mb-8 max-w-2xl">
            {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
            {title && (
              <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>
            )}
            {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
          </header>
        )}

        {showIndex && features.length > 1 && (
          <nav aria-label="特性章节" className="mb-6 hidden @2xl:block">
            <ol className="flex flex-wrap gap-2">
              {features.map((f, i) => {
                const on = f.id === current;
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      aria-current={on ? "step" : undefined}
                      onClick={() => scrollToFeature(f.id)}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-pill border px-3 text-xs outline-none transition-[background-color,border-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                        on ? "border-accent-border bg-accent-soft text-fg" : "border-line bg-surface text-fg-secondary hover:text-fg"
                      )}
                    >
                      {f.icon ? (
                        <span aria-hidden="true" className="inline-flex [&_svg]:size-3.5">
                          {f.icon}
                        </span>
                      ) : (
                        <span className="font-mono-num text-[11px] opacity-60">{String(i + 1).padStart(2, "0")}</span>
                      )}
                      {f.title}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        <StickyScrollReveal
          items={items}
          container={container}
          activeId={current}
          onActiveChange={select}
          stepHeight={stepHeight}
          stickyTop={stickyTop}
        />
      </div>
    </section>
  );
}
