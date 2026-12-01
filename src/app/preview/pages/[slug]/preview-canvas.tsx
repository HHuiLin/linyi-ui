"use client";

import { useEffect, useState } from "react";
import { getPageBySlug } from "@/data/pages";
import { PageRenderer } from "@/components/pages/page-renderer";
import { isPreviewControl, readPreviewQuery, PREVIEW_HEIGHT, PREVIEW_READY } from "@/components/blocks/preview-protocol";

function applyAppearance(theme: string | null, preset: string | null, framed: boolean) {
  const root = document.documentElement;
  root.dataset.preview = "true";
  root.dataset.theme = theme === "obsidian" ? "obsidian" : "paper";
  root.dataset.preset = preset === "neutral" ? "neutral" : "xuan";
  if (framed) {
    document.body.style.minHeight = "0";
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.minHeight = "";
    document.body.style.overflow = "";
  }
}

export function PagePreviewCanvas({ slug }: { slug: string }) {
  const page = getPageBySlug(slug);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const framed = window.parent !== window;
    const initial = readPreviewQuery(window.location.search);
    applyAppearance(initial.theme, initial.preset, framed);

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isPreviewControl(event.data)) return;
      applyAppearance(event.data.theme, event.data.preset, window.parent !== window);
      setReplay((prev) => (prev === event.data.replay ? prev : event.data.replay));
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY, slug }, window.location.origin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  useEffect(() => {
    const root = document.getElementById("page-preview-root");
    if (!root) return;

    let frame = 0;
    const report = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (window.parent === window) return;
      window.parent.postMessage({ type: PREVIEW_HEIGHT, slug, height }, window.location.origin);
    };
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(report);
    });
    ro.observe(root);
    report();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [slug, replay]);

  if (!page) {
    return <p className="p-6 text-sm">未找到这个单页</p>;
  }

  return (
    <div id="page-preview-root" className="w-full min-w-0 overflow-x-clip">
      <div key={replay}>
        <PageRenderer slug={page.slug} />
      </div>
    </div>
  );
}
