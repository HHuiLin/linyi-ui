"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { PRICES, yuan } from "@/data/pricing";
import { useApp } from "@/components/app-provider";
import {
  PricingMatrix,
  type PricingSelection,
  type PricingSkuId,
} from "@/registry/blocks/pricing-matrix/component";
import { DeliveryPreview } from "@/components/pricing/delivery-preview";
import { LicenseComparisonTable } from "@/components/pricing/comparison-and-cost";
import { LicenseWorkbench } from "@/components/pricing/license-workbench";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import { parsePlanQuery, type PlanQuery } from "@/components/pricing/plan-query";
import { SiteFooter } from "@/components/site-footer";

const SKU_NAMES: Record<Exclude<PricingSkuId, "free">, string> = {
  "ui-yearly": "Pro 区块与整页（年度）",
  "ui-lifetime": "Pro 区块与整页（买断）",
  "blocks-yearly": "Pro 区块与整页（年度）",
  "blocks-lifetime": "Pro 区块与整页（买断）",
  "oriental-kit": "东方雅集套件",
  bundle: "Pro 全量含模板",
  "ai-kit": "AI 代理套件",
};

export default function PricingPage() {
  const router = useRouter();
  const { proUnlocked } = useApp();
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [preset, setPreset] = useState<PlanQuery | null>(null);

  // 从 /pro 带着 ?plan= 进来：矩阵切到同样的人数与周期，授权区写明所选档位
  useEffect(() => {
    const query = parsePlanQuery(window.location.search);
    if (!query) return;
    setPreset(query);
    // 档位名里已经带了周期（如「Pro 区块与整页（买断）」），这里只补席位
    const seatText = query.audience === "team" ? `（${query.seats} 席位）` : "";
    setSelectedNote(`已选择 ${SKU_NAMES[query.sku as Exclude<PricingSkuId, "free">]}${seatText}`);
    // 上方内容挂载后高度会变，等一帧再对准授权区，不靠浏览器按锚点那一下
    const frame = requestAnimationFrame(() => {
      document.getElementById("license-unlock")?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const counts = useMemo(() => {
    const proItems = CATALOG_ITEMS.filter((i) => i.tier === "pro");
    return {
      freeCount: CATALOG_ITEMS.length - proItems.length,
      proCount: proItems.length,
      blocksProCount: getItemsBySection("blocks").filter((i) => i.tier === "pro").length,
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
    const cycleText = sel.sku === "blocks-yearly" || sel.sku === "ui-yearly" ? "/年" : " 买断";
    scrollToUnlock(`已选择 ${SKU_NAMES[sel.sku]}（${seatText}¥${sel.totalPrice.toLocaleString()}${cycleText}）`);
  };

  const handleSelectTablePlan = (sku: PricingSkuId) => {
    if (sku === "free") {
      router.push("/components");
      return;
    }
    const prices: Record<Exclude<PricingSkuId, "free">, string> = {
      "ui-yearly": `${yuan(PRICES.blocksYearly)}/年`,
      "ui-lifetime": `${yuan(PRICES.blocksLifetime)} 买断`,
      "blocks-yearly": `${yuan(PRICES.blocksYearly)}/年`,
      "blocks-lifetime": `${yuan(PRICES.blocksLifetime)} 买断`,
      "oriental-kit": `${yuan(PRICES.blocksLifetime)} 买断`,
      "ai-kit": `${yuan(PRICES.blocksLifetime)} 买断`,
      bundle: `${yuan(PRICES.bundle)} 买断`,
    };
    scrollToUnlock(`已选择 ${SKU_NAMES[sku]}（${prices[sku]}）`);
  };

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* 1. HERO + INTERACTIVE DELIVERY PREVIEW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {counts.freeCount} 个免费
              </span>
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {counts.blocksProCount} 个 Pro 区块
              </span>
              <span className="px-3 min-h-[30px] tactile rounded-full text-xs font-mono-num inline-flex items-center text-fg-secondary">
                {PAGES.length} 套完整单页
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
            key={preset ? `${preset.sku}-${preset.audience}-${preset.seats}` : "default"}
            defaultAudience={preset?.audience}
            defaultSeats={preset?.audience === "team" ? preset.seats : undefined}
            defaultUiCycle={preset?.sku === "blocks-yearly" ? "yearly" : undefined}
            mode="three-tier"
            blocksYearly={PRICES.blocksYearly}
            blocksLifetime={PRICES.blocksLifetime}
            bundleLifetime={PRICES.bundle}
            blocksProCount={counts.blocksProCount}
            pagesCount={PAGES.length}
            templatesCount={TEMPLATES.length}
            freeComponents={counts.freeCount}
            proUnlocked={proUnlocked}
            onSelectPlan={handleSelectMatrixPlan}
          />
        </section>

        {/* 3. SKU COMPARISON TABLE */}
        <LicenseComparisonTable
          freeCount={counts.freeCount}
          blocksProCount={counts.blocksProCount}
          pagesCount={PAGES.length}
          templatesCount={TEMPLATES.length}
          onSelectPlan={handleSelectTablePlan}
        />

        <LicenseWorkbench highlightedNote={selectedNote} />

        <PricingFaq />
      </main>

      <SiteFooter />
    </>
  );
}
