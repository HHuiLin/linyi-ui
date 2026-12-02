"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import type { CatalogSection, ItemTier } from "@/data/catalog";
import type { ThemeMode } from "@/components/app-provider";
import { cn } from "@/lib/cn";
import { ProBadge } from "@/components/ui/pro-badge";
import { LazyStage } from "@/components/ui/lazy-stage";
import { PreviewFit, previewStageWidth } from "@/components/ui/preview-fit";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview } from "@/components/previews/preload-preview";

interface SpecimenCardProps {
  section: CatalogSection;
  slug: string;
  name: string;
  code: string;
  tier: ItemTier;
  summary?: string;
  sectionLabel?: string;
  eager?: boolean;
  forcedTheme?: ThemeMode;
  className?: string;
  stageWidth?: number;
  titleAs?: "h2" | "h3" | "span";
  /** summary：第二行是简介。meta：第二行是编号和分区。 */
  caption?: "summary" | "meta";
}

export function SpecimenCard({
  section,
  slug,
  name,
  code,
  tier,
  summary,
  sectionLabel,
  eager = false,
  forcedTheme,
  className,
  stageWidth,
  titleAs = "h3",
  caption = "summary",
}: SpecimenCardProps) {
  const TitleTag = titleAs;
  const router = useRouter();
  const href = `/components/${section}/${slug}`;

  // 演示里本身有链接和按钮，卡片不能再是 <a>，否则会嵌套 <a> 导致水合报错。
  // 标题是真正的链接；点卡片其余空白处时，用脚本跳到同一个详情页。
  const handleCardClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    // 弹层走 Portal，React 事件仍会冒泡到这里，只处理卡片 DOM 内部的点击。
    if (!event.currentTarget.contains(target)) return;
    if (target.closest(INTERACTIVE_SELECTOR)) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      window.open(href, "_blank", "noopener");
      return;
    }
    router.push(href);
  };

  return (
    <article
      onMouseEnter={() => preloadPreview(section, slug)}
      onClick={handleCardClick}
      className={cn(
        "specimen-panel group flex h-full min-h-0 cursor-pointer flex-col text-inherit",
        className,
      )}
    >
      <LazyStage
        eager={eager}
        onApproach={() => preloadPreview(section, slug)}
        className="inset-well relative min-h-0 flex-1 overflow-hidden"
        style={{ color: "var(--fg-primary)" }}
      >
        <PreviewFit interactive zoom stageWidth={stageWidth ?? previewStageWidth(slug)}>
          <CatalogPreview section={section} slug={slug} forcedTheme={forcedTheme} />
        </PreviewFit>
      </LazyStage>

      <div className="mt-1.5 flex min-h-[length:var(--site-list-row)] items-center px-2.5 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <TitleTag className="truncate text-xs font-semibold">
              <Link
                href={href}
                onFocus={() => preloadPreview(section, slug)}
                className="rounded-sm text-inherit no-underline outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {name}
              </Link>
            </TitleTag>
            {tier === "pro" ? (
              <ProBadge />
            ) : caption === "summary" ? (
              <span className="font-mono-num flex-shrink-0 text-[10px]" style={{ color: "var(--fg-muted)" }}>
                {code}
              </span>
            ) : null}
            {caption === "summary" && sectionLabel ? (
              <span className="flex-shrink-0 text-[10px]" style={{ color: "var(--fg-muted)" }}>
                {sectionLabel}
              </span>
            ) : null}
          </div>
          {caption === "meta" ? (
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: "var(--fg-secondary)" }}>
              <span className="font-mono-num opacity-70">{code}</span>
              {sectionLabel ? (
                <>
                  <span>·</span>
                  <span className="truncate">{sectionLabel}</span>
                </>
              ) : null}
            </div>
          ) : summary ? (
            <p className="mt-0.5 truncate text-[11px]" style={{ color: "var(--fg-secondary)" }}>
              {summary}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, label, canvas, [role='tab'], [role='slider'], [role='button'], [role='menuitem'], [role='option'], [contenteditable='true']";
