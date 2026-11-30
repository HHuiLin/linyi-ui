"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { PRICES, kitFrom, yuan } from "@/data/pricing";
import { useApp } from "@/components/app-provider";
import { ProBadge } from "@/components/ui/pro-badge";
import { DeliveryPreview } from "@/components/pricing/delivery-preview";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { TemplatesShowcase } from "@/components/templates/templates-showcase";
import { LicenseWorkbench } from "@/components/pricing/license-workbench";
import { SiteFooter } from "@/components/site-footer";
import { CountUp } from "@/components/ui/count-up";

export default function ProPage() {
  const { proUnlocked } = useApp();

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
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2">
              <ProBadge />
              <span className="font-mono-num text-xs text-fg-secondary">
                {stats.pro} 个 Pro 组件与区块 · {TEMPLATES.length} 套整站模板
              </span>
            </div>

            <h1 className="text-3xl sm:text-[44px] font-semibold tracking-[-0.035em] leading-[1.12]">
              Linyi
              <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
                Pro
              </span>
              组件与模板全景
            </h1>

            <p className="text-sm leading-6 text-fg-secondary max-w-lg">
              集中预览全部东方雅集器物材质、高工艺动效、AI 代理套件、业务区块与 {TEMPLATES.length} 套完整交互模板，所有条目均可在线操作体验。
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/pricing" className="lg-btn lg-accent btn-beam px-6 h-control-lg text-xs">
                <span>{proUnlocked ? "查看授权方案与席位" : `查看定价与买断方案 · ${yuan(kitFrom)} 起`}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <a href="#pro-all-wall" className="ui-btn ui-btn-default px-5 h-control-lg text-xs">
                <span>浏览全部 {stats.pro} 个 Pro</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DeliveryPreview />
          </div>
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

        {/* 5. CONCISE PRICING HANDOFF & DEMO UNLOCK */}
        <section className="lacquer-panel rounded-[20px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-xl font-semibold tracking-tight">查看完整定价矩阵与团队席位折扣</h2>
            <p className="text-xs leading-relaxed text-fg-secondary">
              单套件 {yuan(kitFrom)} 起，全量合集 {yuan(PRICES.bundle)} 一次买断，含全部 {stats.pro} 个 Pro 组件与 {TEMPLATES.length} 套整站模板。定价页可以对比各方案，并计算 2–50 席位折扣。
            </p>
          </div>
          <Link href="/pricing" className="lg-btn lg-accent btn-beam px-5 h-control-lg text-xs flex-shrink-0 self-start md:self-auto">
            <span>前往定价与授权页</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </section>

        <LicenseWorkbench />
      </main>

      <SiteFooter />
    </>
  );
}
