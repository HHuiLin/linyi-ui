"use client";

import { useEffect, useState } from "react";
import { getItemsBySection } from "@/data/catalog";
import { BlocksShowcaseClient } from "@/components/blocks/blocks-showcase-client";
import type { BlockStageSource } from "@/components/blocks/block-source";
import { SiteFooter } from "@/components/site-footer";

let cachedSources: Record<string, BlockStageSource> | null = null;
let loadingSources: Promise<Record<string, BlockStageSource>> | null = null;

/** 区块源码很大，悬停时先取，点击时就能直接用。 */
export function warmBlockSources() {
  if (cachedSources) return Promise.resolve(cachedSources);
  if (!loadingSources) {
    loadingSources = import("@/generated/registry-sources").then((mod) => {
      const sources: Record<string, BlockStageSource> = {};
      for (const item of getItemsBySection("blocks")) {
        const source = mod.getRegistrySource("blocks", item.slug);
        sources[item.slug] = {
          componentCode: source?.componentCode ?? "",
          previewSnippet: source?.previewSnippet ?? "",
          targetPath: source?.targetPath ?? "",
        };
      }
      cachedSources = sources;
      return sources;
    });
  }
  return loadingSources;
}

export function BlocksInstant({ variant }: { variant: "section" | "page" }) {
  const [sources, setSources] = useState<Record<string, BlockStageSource> | null>(cachedSources);

  useEffect(() => {
    if (sources) return;
    let cancel = false;
    warmBlockSources().then((next) => {
      if (!cancel) setSources(next);
    });
    return () => {
      cancel = true;
    };
  }, [sources]);

  const body = sources ? <BlocksShowcaseClient sources={sources} /> : null;
  if (variant === "page") {
    return (
      <>
        <div className="mx-auto max-w-[1440px] px-3 pb-16 pt-6 sm:px-6 lg:px-8">{body}</div>
        <SiteFooter maxWidthClass="max-w-[1440px]" />
      </>
    );
  }
  return <div className="mx-auto max-w-[1440px] px-3 pb-20 pt-6 sm:px-6 lg:px-8">{body}</div>;
}
