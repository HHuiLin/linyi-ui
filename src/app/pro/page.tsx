"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { PRICES, yuan } from "@/data/pricing";
import { ProBadge } from "@/components/ui/pro-badge";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { TemplatesShowcase } from "@/components/templates/templates-showcase";
import { SiteFooter } from "@/components/site-footer";
import { CountUp } from "@/components/ui/count-up";

export default function ProPage() {
  const stats = useMemo(() => {
    const proItems = CATALOG_ITEMS.filter((i) => i.tier === "pro");
    const motionPro = getItemsBySection("motion").filter((i) => i.tier === "pro").length;
    const orientalPro = getItemsBySection("oriental").filter((i) => i.tier === "pro").length;
    const agentPro = getItemsBySection("agents").filter((i) => i.tier === "pro").length;
    const blockPro = getItemsBySection("blocks").filter((i) => i.tier === "pro").length;
    return {
      pro: proItems.length,
      uiPro: motionPro + blockPro,
      orientalPro,
      agentPro,
    };
  }, []);

  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* 1. PRO HERO */}
        <section className="space-y-5">
          <div className="inline-flex items-center gap-2">
            <ProBadge />
            <span className="font-mono-num text-xs text-fg-secondary">
              {stats.pro} 个 Pro 组件与区块 · {TEMPLATES.length} 套整站模板
            </span>
          </div>

          <h1 className="text-balance text-3xl sm:text-[44px] font-semibold tracking-[-0.035em] leading-[1.12]">
            Linyi
            <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
              Pro
            </span>
            组件与模板
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/pricing" className="lg-btn lg-accent btn-beam px-6 h-control-lg text-xs">
              <span>查看定价</span>
            </Link>
            <a href="#pro-all-wall" className="ui-btn ui-btn-default px-5 h-control-lg text-xs">
              <span>浏览全部 {stats.pro} 个 Pro</span>
            </a>
          </div>

          <p className="font-mono-num text-xs text-fg-secondary">
            {yuan(PRICES.blocksYearly)} 起
            <span className="mx-1.5 opacity-40">·</span>
            全量合集 {yuan(PRICES.bundle)} 一次买断
          </p>
        </section>

        {/* 2. PRO ASSET METRICS BAR */}
        <section className="lacquer-panel grid grid-cols-2 lg:grid-cols-4 rounded-[18px] overflow-hidden">
          {[
            { value: stats.pro, label: "Pro 组件与区块" },
            { value: stats.orientalPro, label: "东方雅集 Pro" },
            { value: stats.agentPro, label: "AI 代理 Pro" },
            { value: stats.uiPro, label: "动效与区块 Pro" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-5 sm:p-6 flex flex-col gap-1 border-line ${
                idx % 2 === 0 ? "border-r" : "lg:border-r"
              } ${idx < 2 ? "border-b lg:border-b-0" : ""} ${idx === 3 ? "lg:border-r-0" : ""}`}
            >
              <CountUp value={stat.value} className="font-mono-num text-2xl font-semibold tracking-tight" />
              <span className="text-xs text-fg-secondary">{stat.label}</span>
            </div>
          ))}
        </section>

        {/* 3. COMPLETE TEMPLATES */}
        <TemplatesShowcase />

        {/* 4. ALL PRO LIVE CATALOG */}
        <div id="pro-all-wall" className="scroll-mt-24">
          <ProBentoWall mode="all" heading={`全部 Pro（${stats.pro}）`} />
        </div>

      </main>

      <SiteFooter />
    </>
  );
}
