"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG_ITEMS } from "@/data/catalog";
import { cn } from "@/lib/cn";
import { ChangelogFeed } from "@/registry/blocks/changelog-feed/component";
import { DualPricing } from "@/registry/blocks/dual-pricing/component";
import { FeatureBento } from "@/registry/blocks/feature-bento/component";
import { HeroSplit } from "@/registry/blocks/hero-split/component";
import { TestimonialsWall } from "@/registry/blocks/testimonials-wall/component";
import { scrollSection } from "./template-utils";

export function AiLandingTemplate({ embedded }: { embedded?: boolean }) {
  const [navHint, setNavHint] = useState<string | null>(null);
  // 提示复位定时器：重复触发时先清除旧定时器，卸载时统一清理，避免提前复位与卸载后更新状态
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    []
  );

  const total = String(CATALOG_ITEMS.length);
  const heroStats = useMemo(
    () => [
      { value: total, label: "独立源码" },
      { value: "0", label: "运行时锁定" },
      { value: "MIT", label: "基础开源" },
    ],
    [total]
  );

  const handleJump = (id: string, label: string) => {
    if (embedded) {
      setNavHint(`已定位：${label}`);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setNavHint(null), 1600);
      return;
    }
    scrollSection(id);
  };

  return (
    <div className={cn("space-y-8 p-4 sm:p-6 bg-canvas text-fg", embedded && "space-y-6")}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line text-xs">
        <span className="font-semibold">Aether AI</span>
        <div className="flex items-center gap-4 text-fg-secondary">
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-features", "特性")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            特性
          </button>
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-pricing", "定价")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            定价
          </button>
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-changelog", "更新日志")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            更新日志
          </button>
        </div>
        <div className="flex items-center gap-2">
          {navHint && <span className="font-mono-num text-[10px] text-accent">{navHint}</span>}
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-pricing", "开始使用")}
            className="ui-btn ui-btn-solid h-7 px-3 text-[11px]"
          >
            <span>开始使用</span>
          </button>
        </div>
      </div>

      <HeroSplit
        className="max-w-none"
        badge={`v2.6 · ${total} 个源码组件`}
        stats={heroStats}
        onPrimaryAction={() => handleJump("tpl-ai-pricing", "定价方案")}
        onSecondaryAction={() => handleJump("tpl-ai-features", "特性网格")}
      />

      <div id="tpl-ai-features" className="scroll-mt-4">
        <FeatureBento className="max-w-none" />
      </div>

      {!embedded && (
        <>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">用户反馈</h3>
            <TestimonialsWall className="max-w-none" />
          </div>
          <div id="tpl-ai-pricing" className="space-y-4 scroll-mt-4">
            <h3 className="text-lg font-semibold">定价方案</h3>
            <DualPricing className="max-w-none" />
          </div>
          <div id="tpl-ai-changelog" className="space-y-4 scroll-mt-4">
            <h3 className="text-lg font-semibold">版本日志</h3>
            <ChangelogFeed className="max-w-none" />
          </div>
        </>
      )}
    </div>
  );
}
