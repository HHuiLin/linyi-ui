"use client";

import { useEffect, useState } from "react";
import { getItemBySlug } from "@/data/catalog";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import {
  PREVIEW_HEIGHT,
  PREVIEW_READY,
  isPreviewControl,
  readPreviewQuery,
} from "@/components/blocks/preview-protocol";

function applyAppearance(theme: string | null) {
  const root = document.documentElement;
  root.dataset.preview = "true";
  root.dataset.theme = theme === "obsidian" ? "obsidian" : "paper";
  root.dataset.preset = "xuan";
  document.body.style.minHeight = "0";
  document.body.style.overflow = "hidden";
}

export function BlockPreviewCanvas({ slug }: { slug: string }) {
  const item = getItemBySlug(slug);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const initial = readPreviewQuery(window.location.search);
    applyAppearance(initial.theme);

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isPreviewControl(event.data)) return;
      applyAppearance(event.data.theme);
      setReplay((prev) => (prev === event.data.replay ? prev : event.data.replay));
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY, slug }, window.location.origin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  useEffect(() => {
    const root = document.getElementById("block-preview-root");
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

  if (!item || item.section !== "blocks") {
    return <p className="p-6 text-sm">未找到这个区块</p>;
  }

  return (
    <div id="block-preview-root" data-block-preview="" className="w-full min-w-0">
      <div key={replay}>
        <CatalogPreview section="blocks" slug={slug} />
      </div>
    </div>
  );
}
