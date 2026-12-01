"use client";

import { useEffect, useRef, useState } from "react";
import {
  PREVIEW_CONTROL,
  isPreviewHeight,
  type PreviewPreset,
  type PreviewTheme,
} from "@/components/blocks/preview-protocol";

export type BlockViewport = "desktop" | "tablet" | "mobile";

const VIEWPORT_WIDTH: Record<BlockViewport, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

interface BlockPreviewFrameProps {
  slug: string;
  title: string;
  theme: PreviewTheme;
  preset: PreviewPreset;
  replay: number;
  viewport?: BlockViewport;
}

export function BlockPreviewFrame({
  slug,
  title,
  theme,
  preset,
  replay,
  viewport = "desktop",
}: BlockPreviewFrameProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const queryRef = useRef({ slug: "", search: "" });
  const [height, setHeight] = useState(560);
  const [loaded, setLoaded] = useState(false);

  if (queryRef.current.slug !== slug) {
    queryRef.current = {
      slug,
      search: `theme=${theme}&preset=${preset}`,
    };
  }

  const src = `/preview/blocks/${queryRef.current.slug}/?${queryRef.current.search}`;

  useEffect(() => {
    setLoaded(false);
    setHeight(560);
  }, [slug]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (!isPreviewHeight(event.data) || event.data.slug !== slug) return;
      const next = Math.min(4800, Math.max(180, Math.ceil(event.data.height) + 2));
      setHeight((prev) => (Math.abs(prev - next) < 2 ? prev : next));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  useEffect(() => {
    if (!loaded) return;
    frameRef.current?.contentWindow?.postMessage(
      { type: PREVIEW_CONTROL, theme, preset, replay },
      window.location.origin,
    );
  }, [loaded, theme, preset, replay]);

  return (
    <div className="flex w-full min-w-0 justify-center bg-[var(--bg-canvas)]">
      <iframe
        ref={frameRef}
        title={title}
        src={src}
        scrolling="no"
        onLoad={() => setLoaded(true)}
        className="block min-w-0 max-w-full border-0 bg-transparent"
        style={{
          width: VIEWPORT_WIDTH[viewport],
          height,
          transition: "width 300ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />
    </div>
  );
}
