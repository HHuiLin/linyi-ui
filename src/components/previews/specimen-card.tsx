"use client";

import Link from "next/link";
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

  return (
    <Link
      href={`/components/${section}/${slug}`}
      onMouseEnter={() => preloadPreview(section, slug)}
      onFocus={() => preloadPreview(section, slug)}
      onClick={(event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (target.closest("button, input, textarea, select, canvas, [role='tab'], [role='slider'], [role='button']")) {
          event.preventDefault();
        }
      }}
      className={cn(
        "specimen-panel group flex h-full min-h-0 flex-col text-inherit no-underline",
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
            <TitleTag className="truncate text-xs font-semibold">{name}</TitleTag>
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
    </Link>
  );
}
