"use client";

import Link from "next/link";
import { TEMPLATES } from "@/data/templates";
import { yuan } from "@/data/pricing";
import { preloadRoutePreviews, preloadTemplate } from "@/components/previews/preload-preview";

export function HomeTemplatesStrip() {
  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-medium tracking-tight sm:text-[1.75rem]">整站模板</h2>
          <span className="font-mono-num text-sm" style={{ color: "var(--fg-muted)" }}>
            {TEMPLATES.length}
          </span>
        </div>
        <Link
          href="/templates"
          className="text-sm"
          style={{ color: "var(--fg-secondary)" }}
          onPointerEnter={() => preloadRoutePreviews("/templates")}
          onFocus={() => preloadRoutePreviews("/templates")}
        >
          全部模板
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {TEMPLATES.map((tpl) => (
          <article key={tpl.slug} className="lacquer-panel flex min-w-0 flex-col rounded-[20px] p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-medium">{tpl.name}</h3>
              <span className="font-mono-num shrink-0 text-sm">{yuan(tpl.price)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tpl.sections.map((section) => (
                <span
                  key={section}
                  className="rounded-full px-2 py-1 text-[11px]"
                  style={{
                    background: "var(--bg-canvas)",
                    color: "var(--fg-secondary)",
                    border: "1px solid var(--line-subtle)",
                  }}
                >
                  {section}
                </span>
              ))}
            </div>
            <div className="mt-4">
              <Link
                href={`/templates/${tpl.slug}`}
                className="ui-btn ui-btn-default h-control-sm px-3 text-xs"
                onPointerEnter={() => preloadTemplate(tpl.slug)}
                onFocus={() => preloadTemplate(tpl.slug)}
              >
                <span>全屏预览</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
