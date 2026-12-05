"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getItemBySlug, SECTION_META } from "@/data/catalog";
import { PRO_GROUPS, findProGroup } from "@/data/pro-index";
import { getProStats } from "@/data/pro-sales";
import { PRICES } from "@/data/pricing";
import { useApp } from "@/components/app-provider";
import { BlockSceneShowcase, type BlockScene } from "@/components/blocks/block-scene-showcase";
import { ProBadge } from "@/components/ui/pro-badge";
import { CountUp } from "@/components/ui/count-up";
import { ProBentoWall, type ProWallFilter } from "@/components/pricing/pro-bento-wall";
import { ProBlockIndex } from "@/components/pricing/pro-block-index";
import { ProDeliveryGrid, ProHeroPoints } from "@/components/pricing/pro-selling-points";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import { selectionNote } from "@/components/pricing/plan-query";
import { LicenseWorkbench } from "@/components/pricing/license-workbench";
import { TemplatesShowcase } from "@/components/templates/templates-showcase";
import { SiteFooter } from "@/components/site-footer";
import { RoiCalculator } from "@/registry/blocks/roi-calculator/component";
import { PricingMatrix, type PricingSelection } from "@/registry/blocks/pricing-matrix/component";
import { CtaAmbientBanner } from "@/registry/blocks/cta-ambient-banner/component";

const PRO_SCENES: readonly BlockScene[] = [
  { slug: "hero-showcase-scroll", label: "首屏" },
  { slug: "pricing-matrix", label: "定价" },
  { slug: "analytics-dashboard-block", label: "数据看板" },
  { slug: "agent-chat-shell", label: "AI 工作台" },
  { slug: "oriental-exhibition-hero", label: "东方" },
];

function scrollToId(id: string, block: ScrollLogicalPosition = "start") {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block });
}

function SceneCaption({ scene }: { scene: BlockScene }) {
  const item = getItemBySlug(scene.slug);
  const groupId = findProGroup(scene.slug);
  const group = PRO_GROUPS.find((g) => g.id === groupId);
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      <span className="text-fg">{item?.name ?? scene.label}</span>
      {group ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{group.label}</span>
        </>
      ) : null}
      <span aria-hidden="true">·</span>
      <Link href={`${SECTION_META.blocks.href}/${scene.slug}`} className="underline-offset-4 hover:underline">
        打开
      </Link>
    </span>
  );
}

export default function ProPage() {
  const router = useRouter();
  const { proUnlocked } = useApp();
  const stats = useMemo(() => getProStats(), []);
  const [wallFilter, setWallFilter] = useState<ProWallFilter>("all");
  const [selectedNote, setSelectedNote] = useState<string | null>(null);

  const selectFilter = (filter: ProWallFilter) => {
    setWallFilter(filter);
    scrollToId("pro-all-wall");
  };

  const selectPlan = (sel: PricingSelection) => {
    if (sel.sku === "free") {
      router.push("/components");
      return;
    }
    // 和区块索引一样留在本页：授权区写明所选档位，平滑滚过去
    setSelectedNote(selectionNote({ ...sel, sku: sel.sku }));
    scrollToId("license-unlock", "center");
  };

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
        {/* 1. 首屏 */}
        <section className="space-y-5">
          <div className="inline-flex items-center gap-2">
            <ProBadge />
            <span className="font-mono-num text-xs text-fg-secondary">
              {stats.blocks} 个 Pro 区块 · {stats.pages} 套完整单页 · {stats.templates} 套整站模板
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
            <a
              href="#pro-plans"
              className="lg-btn lg-accent btn-beam px-6 h-control-lg text-xs"
            >
              <span>选择方案</span>
            </a>
            <a
              href="#pro-all-wall"
              className="ui-btn ui-btn-default px-5 h-control-lg text-xs"
              onClick={() => setWallFilter("all")}
            >
              <span>浏览全部 {stats.blocks} 个 Pro 区块</span>
            </a>
          </div>

          <ProHeroPoints />
        </section>

        {/* 2. 指标条 */}
        <section className="lacquer-panel grid grid-cols-2 lg:grid-cols-4 rounded-[18px] overflow-hidden">
          {[
            { value: stats.blocks, label: "个 Pro 区块" },
            { value: stats.pages, label: "套完整单页" },
            { value: stats.templates, label: "套整站模板" },
            { value: stats.free, label: "个免费组件" },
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

        {/* 3. 实景预览窗 */}
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">Pro 区块实景</h2>
          <BlockSceneShowcase
            scenes={PRO_SCENES}
            ariaLabel="Pro 区块实景"
            layoutId="pro-block-scene"
            deferUntilVisible
            caption={(scene) => <SceneCaption scene={scene} />}
          />
        </section>

        {/* 4. 区块索引 */}
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">区块索引</h2>
          <ProBlockIndex active={wallFilter} onSelect={selectFilter} />
        </section>

        {/* 5. 整站模板 */}
        <div id="pro-templates" className="scroll-mt-24">
          <TemplatesShowcase />
        </div>

        {/* 6. 交付方式 */}
        <ProDeliveryGrid />

        {/* 7. 计算器 */}
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold tracking-tight">算一下自己做要多久</h2>
          <RoiCalculator proPrice={PRICES.blocksLifetime} onAction={() => scrollToId("pro-plans")} />
        </section>

        {/* 8. 定价 */}
        <section id="pro-plans" className="scroll-mt-24 space-y-4">
          <PricingMatrix
            title="选择方案"
            mode="three-tier"
            blocksYearly={PRICES.blocksYearly}
            blocksLifetime={PRICES.blocksLifetime}
            bundleLifetime={PRICES.bundle}
            blocksProCount={stats.blocks}
            pagesCount={stats.pages}
            templatesCount={stats.templates}
            freeComponents={stats.free}
            proUnlocked={proUnlocked}
            onSelectPlan={selectPlan}
          />
          <LicenseWorkbench highlightedNote={selectedNote} />
          <Link href="/pricing" className="inline-block text-xs text-fg-secondary underline-offset-4 hover:underline">
            查看完整授权与对照表
          </Link>
        </section>

        {/* 9. 答疑 */}
        <PricingFaq />

        {/* 10. 文末横幅 */}
        <CtaAmbientBanner
          title="挑好区块，改成你的产品"
          description={`${stats.blocks} 个 Pro 区块、${stats.pages} 套完整单页和 ${stats.templates} 套整站模板，源码写进你的项目。`}
          primaryAction={{ label: "选择方案", onClick: () => scrollToId("pro-plans") }}
          secondaryAction={{ label: "浏览免费组件", href: "/components" }}
        />

        {/* 11. 全部 Pro */}
        <div id="pro-all-wall" className="scroll-mt-24">
          <ProBentoWall
            mode="all"
            heading={`全部 Pro（${stats.blocks}）`}
            filter={wallFilter}
            onFilterChange={setWallFilter}
          />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
