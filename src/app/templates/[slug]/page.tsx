"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Monitor, Tablet, Smartphone } from "lucide-react";
import { TEMPLATES, getTemplateBySlug } from "@/data/templates";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { ProBadge } from "@/components/ui/pro-badge";
import { TemplateRenderer } from "@/components/templates/template-renderer";

type Viewport = "desktop" | "tablet" | "mobile";

const VIEWPORT_OPTIONS = [
  { id: "desktop" as Viewport, label: "桌面", icon: <Monitor className="w-3.5 h-3.5" /> },
  { id: "tablet" as Viewport, label: "平板", icon: <Tablet className="w-3.5 h-3.5" /> },
  { id: "mobile" as Viewport, label: "手机", icon: <Smartphone className="w-3.5 h-3.5" /> },
] as const;

export default function TemplateDetailPage() {
  const params = useParams<{ slug: string }>();
  const tpl = getTemplateBySlug(params.slug);

  const [viewport, setViewport] = useState<Viewport>("desktop");

  if (!tpl) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-sm font-semibold">未找到该模板</div>
        <Link href="/templates" className="lg-btn lg-clear px-4 h-9 text-xs">
          <span>返回模板列表</span>
        </Link>
      </main>
    );
  }

  const maxWidth =
    viewport === "mobile" ? "390px" : viewport === "tablet" ? "820px" : "100%";

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/templates" className="lg-btn lg-clear h-9 px-3.5 text-xs">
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

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden md:flex items-center gap-1">
            {TEMPLATES.map((t) => (
              <Link
                key={t.slug}
                href={`/templates/${t.slug}`}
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

          <Link href="/pricing" className="lg-btn lg-accent h-9 px-4 text-xs">
            <span>获取授权</span>
          </Link>
        </div>
      </div>

      <div className="specimen-panel p-2.5">
        <div className="flex justify-center">
          <div
            style={{
              maxWidth,
              backgroundColor: "var(--bg-canvas)",
              color: "var(--fg-primary)",
            }}
            className="w-full inset-well transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            <TemplateRenderer slug={tpl.slug} />
          </div>
        </div>
      </div>
    </main>
  );
}
