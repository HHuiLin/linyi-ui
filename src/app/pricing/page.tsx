"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { PRICES, yuan } from "@/data/pricing";
import { useApp } from "@/components/app-provider";
import {
  PricingMatrix,
  type PricingSelection,
  type PricingSkuId,
} from "@/registry/blocks/pricing-matrix/component";
import { RoiCalculator } from "@/registry/blocks/roi-calculator/component";
import { DeliveryPreview } from "@/components/pricing/delivery-preview";
import { TechnicalPillars, ValuePropsSplit } from "@/components/pricing/value-props-split";
import { CostReplacementCard, LicenseComparisonTable } from "@/components/pricing/comparison-and-cost";
import { LicenseWorkbench } from "@/components/pricing/license-workbench";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/ui/reveal";

const SKU_NAMES: Record<Exclude<PricingSkuId, "free">, string> = {
  "ui-yearly": "UI 与区块版（年度）",
  "ui-lifetime": "UI 与区块版（买断）",
  "oriental-kit": "东方雅集套件",
  bundle: "Pro 全量合集（UI + 东方 + AI）",
  "ai-kit": "AI 代理套件",
};

export default function PricingPage() {
  const router = useRouter();
  const { proUnlocked } = useApp();
  const [selectedNote, setSelectedNote] = useState<string | null>(null);

  const counts = useMemo(() => {
    const proItems = CATALOG_ITEMS.filter((i) => i.tier === "pro");
    const orientalPro = getItemsBySection("oriental").filter((i) => i.tier === "pro").length;
    const aiPro = getItemsBySection("agents").filter((i) => i.tier === "pro").length;
    const uiPro = proItems.length - aiPro - orientalPro;
    return {
      freeCount: CATALOG_ITEMS.length - proItems.length,
      proCount: proItems.length,
      uiProCount: uiPro,
      orientalProCount: orientalPro,
      aiProCount: aiPro,
    };
  }, []);

  const scrollToUnlock = (note?: string) => {
    if (note) setSelectedNote(note);
    document.getElementById("license-unlock")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSelectMatrixPlan = (sel: PricingSelection) => {
    if (sel.sku === "free") {
      router.push("/components");
      return;
    }
    const seatText = sel.audience === "team" ? `${sel.seats} 席位 · ` : "";
    const cycleText = sel.sku === "ui-yearly" ? "/年" : " 买断";
    scrollToUnlock(`已选择 ${SKU_NAMES[sel.sku]}（${seatText}¥${sel.totalPrice.toLocaleString()}${cycleText}）`);
  };

  const handleSelectTablePlan = (sku: Exclude<PricingSkuId, "free">) => {
    const prices: Record<Exclude<PricingSkuId, "free">, string> = {
      "ui-yearly": `${yuan(PRICES.uiYearly)}/年`,
      "ui-lifetime": `${yuan(PRICES.uiLifetime)} 买断`,
      "oriental-kit": `${yuan(PRICES.oriental)} 买断`,
      "ai-kit": `${yuan(PRICES.ai)} 买断`,
      bundle: `${yuan(PRICES.bundle)} 买断`,
    };
    scrollToUnlock(`已选择 ${SKU_NAMES[sku]}（${prices[sku]}）`);
  };

  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* 1. HERO + INTERACTIVE DELIVERY PREVIEW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {counts.freeCount} Free
              </span>
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {counts.uiProCount} UI Pro
              </span>
              <span className="px-3 min-h-[30px] tactile tactile-accent rounded-full text-xs font-mono-num inline-flex items-center">
                {counts.orientalProCount} 东方雅集 Pro
              </span>
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {counts.aiProCount} AI Pro
              </span>
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {TEMPLATES.length} 套模板
              </span>
            </div>

            <h1 className="text-3xl sm:text-[44px] font-semibold tracking-[-0.035em] leading-[1.12]">
              Linyi UI
              <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
                Pro
              </span>
              定价与授权
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <a href="#plans" className="lg-btn lg-accent btn-beam px-6 h-control-lg text-xs">
                <span>选择方案</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <Link href="/pro" className="ui-btn ui-btn-default px-6 h-control-lg text-xs">
                <span>预览全部 {counts.proCount} 个 Pro</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <DeliveryPreview />
          </div>
        </section>

        {/* 2. PRICING MATRIX */}
        <section id="plans" className="scroll-mt-24">
          <PricingMatrix
            prices={{
              uiYearly: PRICES.uiYearly,
              uiLifetime: PRICES.uiLifetime,
              orientalLifetime: PRICES.oriental,
              aiLifetime: PRICES.ai,
              bundleLifetime: PRICES.bundle,
            }}
            uiProCount={counts.uiProCount}
            orientalProCount={counts.orientalProCount}
            aiProCount={counts.aiProCount}
            freeComponents={counts.freeCount}
            proUnlocked={proUnlocked}
            onSelectPlan={handleSelectMatrixPlan}
          />
        </section>

        {/* 3. SKU COMPARISON TABLE */}
        <LicenseComparisonTable
          freeCount={counts.freeCount}
          uiProCount={counts.uiProCount}
          orientalProCount={counts.orientalProCount}
          aiProCount={counts.aiProCount}
          onSelectPlan={handleSelectTablePlan}
        />

        {/* 4. SAVINGS CALCULATOR & COST REFERENCE */}
        <section className="space-y-12">
          <RoiCalculator
            proPrice={PRICES.bundle}
            onAction={() => scrollToUnlock(`已选择 Pro 全量合集（${yuan(PRICES.bundle)} 买断）`)}
          />
          <CostReplacementCard />
        </section>

        {/* 5. TECHNICAL PILLARS & DELIVERY DETAILS */}
        <Reveal>
          <TechnicalPillars />
        </Reveal>

        <Reveal>
          <ValuePropsSplit />
        </Reveal>

        {/* 6. LICENSE WORKBENCH */}
        <LicenseWorkbench highlightedNote={selectedNote} />

        {/* 7. FAQ */}
        <Reveal>
          <PricingFaq />
        </Reveal>
      </main>

      <SiteFooter />
    </>
  );
}
