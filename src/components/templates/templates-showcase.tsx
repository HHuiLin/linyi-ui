"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TEMPLATES } from "@/data/templates";
import { ProBadge } from "@/components/ui/pro-badge";
import { LazyStage } from "@/components/ui/lazy-stage";
import { preloadTemplate } from "@/components/previews/preload-preview";
import { TemplateRenderer } from "./template-renderer";

export interface TemplatesShowcaseProps {
  heading?: string;
}

export function TemplatesShowcase({ heading = "模板" }: TemplatesShowcaseProps) {
  const [idx, setIdx] = useState(0);
  const [mounted, setMounted] = useState<number[]>([0]);
  const current = TEMPLATES[idx] ?? TEMPLATES[0];

  useEffect(() => {
    setMounted((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  }, [idx]);

  const warm = (index: number) => {
    const slug = TEMPLATES[index]?.slug;
    if (slug) preloadTemplate(slug);
    setMounted((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const prev = () => setIdx((i) => (i - 1 + TEMPLATES.length) % TEMPLATES.length);
  const next = () => setIdx((i) => (i + 1) % TEMPLATES.length);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
          <span className="font-mono-num text-xs text-fg-muted">
            0{idx + 1} / 0{TEMPLATES.length}
          </span>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          <div className="hidden min-w-0 flex-wrap items-center gap-1.5 sm:flex">
            {TEMPLATES.map((t, tIdx) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => setIdx(tIdx)}
                onPointerEnter={() => warm(tIdx)}
                onFocus={() => warm(tIdx)}
                aria-pressed={tIdx === idx}
                className={`tactile rounded-pill px-3 py-1 text-xs ${
                  tIdx === idx ? "font-medium text-fg" : "text-fg-secondary"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={prev}
            aria-label="上一个模板"
            className="ui-btn ui-btn-default w-8 h-8"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="下一个模板"
            className="ui-btn ui-btn-default w-8 h-8"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <Link href="/templates" className="ui-btn ui-btn-default h-8 px-3 text-xs">
            <span>全部模板</span>
          </Link>
        </div>
      </div>

      {/* Browser-Frame Interactive Preview */}
      <div className="specimen-panel p-2.5 space-y-2.5">
        <div className="px-2 py-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-fg/15 shadow-[inset_0_1px_1px_rgba(0,0,0,0.18)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-fg/15 shadow-[inset_0_1px_1px_rgba(0,0,0,0.18)]" />
              <span className="w-2.5 h-2.5 rounded-full bg-fg/15 shadow-[inset_0_1px_1px_rgba(0,0,0,0.18)]" />
            </div>
            <span className="tactile-track rounded-pill px-3 py-0.5 font-mono-num text-[11px] text-fg-secondary truncate">
              {current.demoHost}
            </span>
            <ProBadge />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-xs text-fg-secondary hidden md:inline">
              {current.includedIn.join(" · ")}
            </span>
            <Link
              href={`/templates/${current.slug}`}
              onPointerEnter={() => preloadTemplate(current.slug)}
              onFocus={() => preloadTemplate(current.slug)}
              className="ui-btn ui-btn-solid h-8 px-3.5 text-xs"
            >
              <span>全屏预览</span>
            </Link>
          </div>
        </div>

        {/* 定价页与 Pro 页中位于首屏之下：进入视口后才下载并挂载模板 */}
        <LazyStage
          className="inset-well max-h-[520px] overflow-y-auto no-scrollbar"
          fallback={<div aria-hidden="true" className="h-[460px]" />}
        >
          {mounted.map((index) => {
            const tpl = TEMPLATES[index];
            if (!tpl) return null;
            const shown = index === idx;
            return (
              <div key={tpl.slug} className={shown ? undefined : "hidden"} inert={shown ? undefined : true}>
                <TemplateRenderer slug={tpl.slug} embedded />
              </div>
            );
          })}
        </LazyStage>

        <div className="px-2 py-1 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-fg">{current.name}</span>
            <span className="text-fg-secondary">{current.summary}</span>
          </div>
          <span className="font-mono-num text-xs text-accent flex-shrink-0">
            单购 ¥{current.price} · Pro 全量含
          </span>
        </div>
      </div>
    </section>
  );
}
