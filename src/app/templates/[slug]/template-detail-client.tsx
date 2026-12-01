"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, Tablet, Smartphone } from "lucide-react";
import { TEMPLATES, getTemplateBySlug } from "@/data/templates";
import { getItemBySlug } from "@/data/catalog";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { FrameSizer } from "@/components/blocks/frame-sizer";
import { ProBadge } from "@/components/ui/pro-badge";
import { preloadPreview, preloadTemplate } from "@/components/previews/preload-preview";
import { TemplateRenderer } from "@/components/templates/template-renderer";

type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORT_OPTIONS = [
  { id: "desktop" as Viewport, label: "桌面", icon: <Monitor className="w-3.5 h-3.5" /> },
  { id: "tablet" as Viewport, label: "平板", icon: <Tablet className="w-3.5 h-3.5" /> },
  { id: "mobile" as Viewport, label: "手机", icon: <Smartphone className="w-3.5 h-3.5" /> },
] as const;

export function TemplateDetailClient({ slug }: { slug: string }) {
  const tpl = getTemplateBySlug(slug);

  const [viewport, setViewport] = useState<Viewport>("desktop");

  if (!tpl) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-sm font-semibold">未找到该模板</div>
        <Link href="/templates" className="ui-btn ui-btn-default px-4 h-9 text-xs">
          <span>返回模板列表</span>
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/templates" className="ui-btn ui-btn-default h-9 px-3.5 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>模板</span>
          </Link>
          <span className="font-mono-num text-xs text-fg-muted">{tpl.code}</span>
          <h1 className="text-lg font-semibold">{tpl.name}</h1>
          <ProBadge />
          <span className="font-mono-num text-xs text-fg-secondary">
            单购 ¥{tpl.price}
          </span>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="hidden min-w-0 flex-wrap items-center gap-1 md:flex">
            {TEMPLATES.map((t) => (
              <Link
                key={t.slug}
                href={`/templates/${t.slug}`}
                onPointerEnter={() => preloadTemplate(t.slug)}
                onFocus={() => preloadTemplate(t.slug)}
                className={`rounded-pill border px-3 py-1 text-xs transition-colors ${
                  t.slug === tpl.slug
                    ? "border-line-strong bg-surface font-medium text-fg"
                    : "border-line text-fg-secondary hover:text-fg"
                }`}
              >
                {t.name}
              </Link>
            ))}
          </div>

          <SpringTabs
            layoutId="template-viewport"
            ariaLabel="预览视口"
            variant="icon"
            options={VIEWPORT_OPTIONS}
            value={viewport}
            onChange={setViewport}
          />

          <Link href="/pricing" className="lg-btn lg-accent btn-beam h-9 px-4 text-xs">
            <span>获取授权</span>
          </Link>
        </div>
      </div>

      <div className="specimen-panel p-2.5 [&_.template-fallback]:h-[720px]">
        <FrameSizer
          viewport={viewport}
          nominal={viewport === "desktop" ? null : viewport === "tablet" ? 820 : 390}
          className="inset-well"
        >
          <div style={{ backgroundColor: "var(--bg-canvas)", color: "var(--fg-primary)" }}>
            <TemplateRenderer slug={tpl.slug} />
          </div>
        </FrameSizer>
      </div>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <article className="lacquer-panel min-w-0 rounded-[20px] p-4">
          <h2 className="text-sm font-medium">包含区块与组件</h2>
          <ul className="mt-3 space-y-1">
            {tpl.blockSlugs.map((slug) => {
              const item = getItemBySlug(slug);
              if (!item) {
                return (
                  <li key={slug} className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                    {slug}
                  </li>
                );
              }
              return (
                <li key={slug}>
                  <Link
                    href={`/components/${item.section}/${item.slug}`}
                    onPointerEnter={() => preloadPreview(item.section, item.slug)}
                    onFocus={() => preloadPreview(item.section, item.slug)}
                    className="flex min-h-8 items-baseline gap-2 text-xs hover:underline"
                  >
                    <span className="font-mono-num shrink-0" style={{ color: "var(--fg-muted)" }}>
                      {item.code}
                    </span>
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </article>

        <article className="lacquer-panel min-w-0 rounded-[20px] p-4">
          <h2 className="text-sm font-medium">项目目录</h2>
          <pre className="mt-3 max-w-full overflow-x-auto font-mono-num text-xs leading-6" style={{ color: "var(--fg-secondary)" }}>
            {tpl.fileTree.join("\n")}
          </pre>
        </article>

        <article className="lacquer-panel min-w-0 rounded-[20px] p-4">
          <h2 className="text-sm font-medium">技术栈与接入</h2>
          <p className="mt-3 text-xs" style={{ color: "var(--fg-secondary)" }}>
            {tpl.stack.join(" · ")}
          </p>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs" style={{ color: "var(--fg-secondary)" }}>
            {tpl.setupSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </article>
      </section>
    </main>
  );
}
