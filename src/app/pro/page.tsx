"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { useApp } from "@/components/app-provider";
import { ProBadge } from "@/components/ui/pro-badge";
import { PricingMatrix, type PricingSelection } from "@/registry/blocks/pricing-matrix/component";
import { DeliveryPreview } from "@/components/pricing/delivery-preview";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { TemplatesShowcase } from "@/components/templates/templates-showcase";
import { TechnicalPillars, ValuePropsSplit } from "@/components/pricing/value-props-split";
import { LicenseWorkbench } from "@/components/pricing/license-workbench";
import { SiteFooter } from "@/components/site-footer";

export default function ProPage() {
  const router = useRouter();
  const { proUnlocked } = useApp();
  const [selectedNote, setSelectedNote] = useState<string | null>(null);

  const stats = useMemo(() => {
    const proItems = CATALOG_ITEMS.filter((i) => i.tier === "pro");
    const motionPro = getItemsBySection("motion").filter((i) => i.tier === "pro").length;
    const orientalPro = getItemsBySection("oriental").filter((i) => i.tier === "pro").length;
    const agentPro = getItemsBySection("agents").filter((i) => i.tier === "pro").length;
    const blockPro = getItemsBySection("blocks").filter((i) => i.tier === "pro").length;
    return {
      pro: proItems.length,
      free: CATALOG_ITEMS.length - proItems.length,
      uiPro: motionPro + blockPro,
      motionPro,
      orientalPro,
      agentPro,
      blockPro,
    };
  }, []);

  const handleSelectPlan = (sel: PricingSelection) => {
    if (sel.sku === "free") {
      router.push("/components/ui");
      return;
    }
    const labels = {
      "ui-yearly": "UI 与区块版（年度）",
      "ui-lifetime": "UI 与区块版（买断）",
      "oriental-kit": "东方雅集套件",
      bundle: "Pro 全量合集",
      "ai-kit": "AI 代理套件",
    } as const;
    const seatText = sel.audience === "team" ? `${sel.seats} 席位 · ` : "";
    setSelectedNote(`已选择 ${labels[sel.sku]}（${seatText}¥${sel.totalPrice.toLocaleString()}）`);
    document.getElementById("license-unlock")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* 1. PRO HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2">
              <ProBadge />
              <span className="font-mono-num text-xs text-fg-secondary">
                {stats.pro} 个 Pro 组件与区块
              </span>
            </div>

            <h1 className="text-3xl sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.12]">
              Linyi
              <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
                Pro
              </span>
              组件合集
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <a href="#pro-plans" className="lg-btn lg-accent px-6 h-control-lg text-xs">
                <span>{proUnlocked ? "查看已激活状态" : "获取 Pro 全量 · ¥699"}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <Link href="/pricing" className="lg-btn lg-clear px-6 h-control-lg text-xs">
                <span>查看完整定价页</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DeliveryPreview />
          </div>
        </section>

        {/* 2. PRO ASSET METRICS BAR */}
        <section
          className="grid grid-cols-2 lg:grid-cols-4 rounded-[18px] overflow-hidden border border-line"
          style={{ background: "var(--bg-surface)" }}
        >
          {[
            { value: String(stats.pro), label: "Pro 组件与区块" },
            { value: String(stats.orientalPro), label: "东方雅集 Pro" },
            { value: String(stats.agentPro), label: "AI 代理 Pro" },
            { value: String(stats.uiPro), label: "动效与区块 Pro" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-5 sm:p-6 flex flex-col gap-1 border-line ${
                idx % 2 === 0 ? "border-r" : "lg:border-r"
              } ${idx < 2 ? "border-b lg:border-b-0" : ""} ${idx === 3 ? "lg:border-r-0" : ""}`}
            >
              <span className="font-mono-num text-2xl font-semibold tracking-tight">{stat.value}</span>
              <span className="text-xs text-fg-secondary">{stat.label}</span>
            </div>
          ))}
        </section>

        {/* 3. COMPLETE TEMPLATES */}
        <TemplatesShowcase />

        {/* 4. ALL PRO LIVE CATALOG */}
        <ProBentoWall mode="all" heading={`全部 Pro（${stats.pro}）`} />

        {/* 4. VALUE PROPS & TECHNICAL PILLARS */}
        <ValuePropsSplit />
        <TechnicalPillars />

        {/* 5. PRICING MATRIX & WORKBENCH */}
        <section id="pro-plans" className="scroll-mt-24">
          <PricingMatrix
            uiProCount={stats.uiPro}
            orientalProCount={stats.orientalPro}
            aiProCount={stats.agentPro}
            freeComponents={stats.free}
            proUnlocked={proUnlocked}
            onSelectPlan={handleSelectPlan}
          />
        </section>

        <LicenseWorkbench highlightedNote={selectedNote} />
      </main>

      <SiteFooter />
    </>
  );
}
