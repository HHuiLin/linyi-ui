"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  PREVIEW_CONTROL,
  isPreviewHeight,
  isPreviewReady,
  type PreviewPreset,
  type PreviewTheme,
} from "@/components/blocks/preview-protocol";
import {
  frameEnterScale,
  frameWidthPx,
  type BlockViewport,
} from "@/components/blocks/frame-width";
import { prefersReducedMotion, runFrameScale, runHeightEase } from "@/components/blocks/frame-motion";

export type { BlockViewport };

interface BlockPreviewFrameProps {
  slug: string;
  title: string;
  theme: PreviewTheme;
  preset: PreviewPreset;
  replay: number;
  viewport?: BlockViewport;
  /** 预览路由前缀，不含末尾斜杠 */
  previewBase?: string;
  /** 内容高度上限，完整单页比单个区块高 */
  maxHeight?: number;
}

function clampPreviewHeight(value: number, maxHeight = 4800) {
  return Math.min(maxHeight, Math.max(180, Math.ceil(value) + 2));
}

export function BlockPreviewFrame({
  slug,
  title,
  theme,
  preset,
  replay,
  viewport = "desktop",
  previewBase = "/preview/blocks",
  maxHeight = 4800,
}: BlockPreviewFrameProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const queryRef = useRef({ slug: "", search: "" });
  const [stageWidth, setStageWidth] = useState(0);
  const [height, setHeight] = useState(560);
  const heightRef = useRef(560);
  const easeUntil = useRef(0);
  const cancelScale = useRef<(() => void) | null>(null);
  const cancelHeight = useRef<(() => void) | null>(null);

  if (queryRef.current.slug !== slug) {
    queryRef.current = {
      slug,
      search: `theme=${theme}&preset=${preset}`,
    };
  }

  const src = `${previewBase}/${queryRef.current.slug}/?${queryRef.current.search}`;
  const px = frameWidthPx(viewport, stageWidth);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const apply = () => {
      const next = Math.round(shell.clientWidth);
      setStageWidth((prev) => (Math.abs(prev - next) < 1 ? prev : next));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(shell);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (!isPreviewHeight(event.data) || event.data.slug !== slug) return;
      const next = clampPreviewHeight(event.data.height, maxHeight);
      setHeight((prev) => (Math.abs(prev - next) < 2 ? prev : next));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [maxHeight, slug]);

  useEffect(() => {
    frameRef.current?.contentWindow?.postMessage(
      { type: PREVIEW_CONTROL, theme, preset, replay },
      window.location.origin,
    );
  }, [theme, preset, replay]);

  useEffect(() => {
    const onReady = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (!isPreviewReady(event.data) || event.data.slug !== slug) return;
      frameRef.current?.contentWindow?.postMessage(
        { type: PREVIEW_CONTROL, theme, preset, replay },
        window.location.origin,
      );
    };
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, [slug, theme, preset, replay]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || replay === 0 || prefersReducedMotion()) return;
    frame.style.opacity = "0";
    const id = window.requestAnimationFrame(() => {
      frame.style.transition = "opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)";
      frame.style.opacity = "1";
    });
    const timer = window.setTimeout(() => {
      if (!frame.isConnected) return;
      frame.style.transition = "";
    }, 220);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(timer);
    };
  }, [replay]);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    const sizer = sizerRef.current;
    if (!shell || !sizer || px <= 0) return;
    if (sizer.dataset.px === String(px) && sizer.dataset.viewport === viewport) return;

    const prev = Number(sizer.dataset.px || "0");
    const prevViewport = sizer.dataset.viewport ?? "";
    sizer.dataset.px = String(px);
    sizer.dataset.viewport = viewport;

    const enter = frameEnterScale(prev, px);
    const animate = prevViewport !== "" && prevViewport !== viewport && enter !== 1;
    if (!animate) return;

    easeUntil.current = performance.now() + 280;
    cancelScale.current?.();
    cancelScale.current = runFrameScale(sizer, enter, "translateX(-50%)");
    shell.style.overflow = "hidden";
    window.setTimeout(() => {
      if (shell.isConnected) shell.style.overflow = "";
    }, 280);
  }, [px, viewport]);

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const prev = heightRef.current;
    const switching = performance.now() < easeUntil.current && Math.abs(prev - height) >= 2;
    if (switching) {
      cancelHeight.current?.();
      cancelHeight.current = runHeightEase(shell, prev, height);
    } else if (Math.abs(prev - height) >= 2) {
      shell.style.transition = "none";
      shell.style.height = `${height}px`;
    }
    heightRef.current = height;
  }, [height]);

  return (
    <div
      ref={shellRef}
      className="block-preview-shell relative w-full min-w-0 bg-[var(--bg-canvas)]"
      style={{ height }}
    >
      <div
        ref={sizerRef}
        className={
          px > 0
            ? "block-preview-sizer absolute top-0 left-1/2 max-w-full origin-top -translate-x-1/2"
            : "block-preview-sizer relative w-full"
        }
        style={{ width: px > 0 ? px : "100%" }}
      >
        <iframe
          ref={frameRef}
          title={title}
          src={src}
          scrolling="no"
          className="block w-full border-0 bg-transparent"
          style={{ height }}
        />
      </div>
    </div>
  );
}

/**
 * 首页多块预览：每块预览只加载一次，切标签时叠放淡入，不等旧内容退出，也不把高度先收回去。
 * 悬停或聚焦时提前挂上下一块；当前这块稳定后再按顺序补其余块。
 */
export function BlockPreviewSwitcher({
  slugs,
  active,
  titleFor,
  theme,
  preset,
  warm,
}: {
  slugs: readonly string[];
  active: string;
  titleFor: (slug: string) => string;
  theme: PreviewTheme;
  preset: PreviewPreset;
  warm?: string | null;
}) {
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const srcs = useRef(new Map<string, string>());
  const shellRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const presetRef = useRef(preset);
  themeRef.current = theme;
  presetRef.current = preset;

  const [mounted, setMounted] = useState<string[]>([active]);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [visible, setVisible] = useState(active);
  const visibleRef = useRef(visible);
  const switchedHeight = useRef<number | null>(null);
  const cancelHeight = useRef<(() => void) | null>(null);

  const mount = useCallback((slug: string) => {
    setMounted((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  }, []);

  for (const slug of mounted) {
    if (!srcs.current.has(slug)) {
      srcs.current.set(slug, `/preview/blocks/${slug}/?theme=${themeRef.current}&preset=${presetRef.current}`);
    }
  }

  useEffect(() => {
    mount(active);
  }, [active, mount]);

  useEffect(() => {
    if (warm) mount(warm);
  }, [mount, warm]);

  useEffect(() => {
    if (!ready[active]) return;
    const next = slugs.find((slug) => !mounted.includes(slug));
    if (!next) return;
    const id = window.setTimeout(() => mount(next), 500);
    return () => window.clearTimeout(id);
  }, [active, mount, mounted, ready, slugs]);

  useEffect(() => {
    if (ready[active]) setVisible(active);
  }, [active, ready]);

  const postAppearance = (frame: HTMLIFrameElement | undefined) => {
    frame?.contentWindow?.postMessage(
      { type: PREVIEW_CONTROL, theme: themeRef.current, preset: presetRef.current, replay: 0 },
      window.location.origin,
    );
  };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isPreviewHeight(event.data)) return;
      const slug = event.data.slug;
      const frame = frames.current.get(slug);
      if (!frame || event.source !== frame.contentWindow) return;
      const next = clampPreviewHeight(event.data.height);
      setHeights((prev) => (prev[slug] !== undefined && Math.abs(prev[slug] - next) < 2 ? prev : { ...prev, [slug]: next }));
      setReady((prev) => (prev[slug] ? prev : { ...prev, [slug]: true }));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    for (const slug of mounted) {
      if (!ready[slug]) continue;
      postAppearance(frames.current.get(slug));
    }
  }, [mounted, ready, theme, preset]);

  const shownHeight = heights[visible];

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell || shownHeight == null) return;
    const switched = visibleRef.current !== visible;
    const prev = switchedHeight.current;
    visibleRef.current = visible;
    switchedHeight.current = shownHeight;
    if (switched && prev != null && Math.abs(prev - shownHeight) >= 2) {
      cancelHeight.current?.();
      cancelHeight.current = runHeightEase(shell, prev, shownHeight);
    }
  }, [visible, shownHeight]);

  return (
    <div
      ref={shellRef}
      className="block-preview-shell relative w-full min-w-0 overflow-hidden bg-[var(--bg-canvas)]"
      style={{ height: shownHeight ?? 480 }}
    >
      {mounted.map((slug) => {
        const shown = slug === visible;
        return (
          <iframe
            key={slug}
            ref={(el) => {
              if (el) frames.current.set(slug, el);
              else frames.current.delete(slug);
            }}
            title={titleFor(slug)}
            src={srcs.current.get(slug) ?? `/preview/blocks/${slug}/`}
            scrolling="no"
            inert={shown ? undefined : true}
            aria-hidden={shown ? undefined : true}
            onLoad={(event) => postAppearance(event.currentTarget)}
            className={`absolute inset-x-0 top-0 block w-full border-0 bg-transparent transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              shown ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            style={{ height: heights[slug] ?? shownHeight ?? 480 }}
          />
        );
      })}
    </div>
  );
}
