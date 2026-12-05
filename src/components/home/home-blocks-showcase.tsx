"use client";

import Link from "next/link";
import { BlockSceneShowcase } from "@/components/blocks/block-scene-showcase";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";

const SCENES = [
  { slug: "hero-showcase-scroll", label: "视差首屏" },
  { slug: "analytics-dashboard-block", label: "分析看板" },
  { slug: "agent-chat-shell", label: "对话工作台" },
  { slug: "oriental-exhibition-hero", label: "山水开场" },
] as const;

export function HomeBlocksShowcase() {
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

      <BlockSceneShowcase scenes={SCENES} ariaLabel="首页区块" layoutId="home-block-scene" />
    </section>
  );
}
