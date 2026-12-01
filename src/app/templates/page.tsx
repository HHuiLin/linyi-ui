"use client";

import Link from "next/link";
import { TEMPLATES } from "@/data/templates";
import { ProBadge } from "@/components/ui/pro-badge";
import { preloadTemplate } from "@/components/previews/preload-preview";
import { TemplateRenderer } from "@/components/templates/template-renderer";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/ui/reveal";
import { LazyStage } from "@/components/ui/lazy-stage";

export default function TemplatesPage() {
  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="font-mono-num text-xs text-fg-muted">
              {TEMPLATES.length} 套整站模板
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">模板</h1>
          </div>

          <Link href="/pricing" className="lg-btn lg-accent btn-beam px-5 h-control-md text-xs">
            <span>查看 Pro 授权方案</span>
          </Link>
        </div>

        <div className="space-y-10">
          {TEMPLATES.map((tpl, idx) => {
            const card = (
              <article className="specimen-panel p-3 space-y-3">
                <div className="px-2 py-1 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono-num text-xs text-fg-muted">{tpl.code}</span>
                    <h2 className="text-base font-semibold">{tpl.name}</h2>
                    <ProBadge />
                    <span className="font-mono-num text-xs text-fg-secondary">
                      单购 ¥{tpl.price} · {tpl.includedIn.join(" / ")}
                    </span>
                  </div>

                  <Link
                    href={`/templates/${tpl.slug}`}
                    className="ui-btn ui-btn-solid h-8 px-4 text-xs"
                    onPointerEnter={() => preloadTemplate(tpl.slug)}
                    onFocus={() => preloadTemplate(tpl.slug)}
                  >
                    <span>全屏交互预览</span>
                  </Link>
                </div>

                {/* 首套模板直接挂载，折叠线以下进入视口才挂载并隔离重绘 */}
                <LazyStage
                  eager={idx === 0}
                  className="inset-well max-h-[460px] overflow-y-auto no-scrollbar"
                  fallback={<div aria-hidden="true" className="h-[460px]" />}
                >
                  <TemplateRenderer slug={tpl.slug} embedded />
                </LazyStage>

                <div className="px-2 pb-1 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-fg-secondary">{tpl.summary}</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tpl.sections.map((sec) => (
                      <span
                        key={sec}
                        className="tactile rounded-pill px-2.5 py-0.5 text-[11px] text-fg-secondary"
                      >
                        {sec}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );

            return idx === 0 ? (
              <div key={tpl.slug}>{card}</div>
            ) : (
              <Reveal key={tpl.slug}>{card}</Reveal>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
