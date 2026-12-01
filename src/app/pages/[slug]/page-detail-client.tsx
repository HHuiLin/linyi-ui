"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, Smartphone, Tablet } from "lucide-react";
import { getItemBySlug } from "@/data/catalog";
import { PAGES, getPageBySlug } from "@/data/pages";
import { preloadPage, preloadPreview } from "@/components/previews/preload-preview";
import { PageRenderer } from "@/components/pages/page-renderer";
import { ProBadge } from "@/components/ui/pro-badge";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { FrameSizer } from "@/components/blocks/frame-sizer";

type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORT_OPTIONS = [
  { id: "desktop" as Viewport, label: "桌面", icon: <Monitor className="h-3.5 w-3.5" /> },
  { id: "tablet" as Viewport, label: "平板", icon: <Tablet className="h-3.5 w-3.5" /> },
  { id: "mobile" as Viewport, label: "手机", icon: <Smartphone className="h-3.5 w-3.5" /> },
];

export function PageDetailClient({ slug }: { slug: string }) {
  const page = getPageBySlug(slug);
  const [viewport, setViewport] = useState<Viewport>("desktop");

  if (!page) {
    return (
      <main className="mx-auto max-w-xl space-y-4 px-4 py-20 text-center">
        <div className="text-sm font-semibold">未找到该单页</div>
        <Link href="/blocks#pages" className="ui-btn ui-btn-default h-9 px-4 text-xs">
          <span>返回区块与整页</span>
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1360px] space-y-5 px-4 pb-16 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/blocks#pages" className="ui-btn ui-btn-default h-9 px-3.5 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>区块与整页</span>
          </Link>
          <span className="font-mono-num text-xs text-fg-muted">{page.code}</span>
          <p className="text-lg font-semibold">{page.name}</p>
          <ProBadge />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-1 md:flex">
            {PAGES.map((item) => (
              <Link
                key={item.slug}
                href={`/pages/${item.slug}`}
                onPointerEnter={() => preloadPage(item.slug)}
                onFocus={() => preloadPage(item.slug)}
                className={`rounded-pill border px-3 py-1 text-xs transition-colors ${
                  item.slug === page.slug
                    ? "border-line-strong bg-surface font-medium text-fg"
                    : "border-line text-fg-secondary hover:text-fg"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
          <SpringTabs
            layoutId="full-page-viewport"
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

      <div className="specimen-panel p-2.5 [&_.page-fallback]:min-h-[720px]">
        <FrameSizer
          viewport={viewport}
          nominal={viewport === "desktop" ? null : viewport === "tablet" ? 768 : 390}
          className="inset-well min-w-0 overflow-x-clip"
        >
          <PageRenderer slug={page.slug} />
        </FrameSizer>
      </div>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <article className="lacquer-panel min-w-0 rounded-[20px] p-4">
          <h2 className="text-sm font-medium">包含的区块与组件</h2>
          <ul className="mt-3 space-y-1">
            {page.blockSlugs.map((blockSlug) => {
              const item = getItemBySlug(blockSlug);
              if (!item) {
                return (
                  <li key={blockSlug} className="text-xs text-fg-secondary">
                    {blockSlug}
                  </li>
                );
              }
              return (
                <li key={blockSlug}>
                  <Link
                    href={`/components/${item.section}/${item.slug}`}
                    onPointerEnter={() => preloadPreview(item.section, item.slug)}
                    onFocus={() => preloadPreview(item.section, item.slug)}
                    className="flex min-h-8 items-baseline gap-2 text-xs hover:underline"
                  >
                    <span className="font-mono-num shrink-0 text-fg-muted">{item.code}</span>
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </article>

        <article className="lacquer-panel min-w-0 rounded-[20px] p-4">
          <h2 className="text-sm font-medium">授权</h2>
          <p className="mt-3 text-xs leading-relaxed text-fg-secondary">
            这套单页包含在{page.includedIn.join("、")}里。公开清单没有其中 Pro 区块的实现。安装时配置私有源和 LINYI_PRO_TOKEN，再按左侧清单逐个加入项目。
          </p>
          <Link href="/pricing" className="mt-4 inline-flex text-xs underline underline-offset-2">
            查看授权方案
          </Link>
        </article>
      </section>
    </main>
  );
}
