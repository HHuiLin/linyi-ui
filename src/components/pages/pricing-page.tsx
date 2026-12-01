"use client";

import * as React from "react";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { PRICES, yuan } from "@/data/pricing";
import { TEMPLATES } from "@/data/templates";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/ui/accordion/component";
import { ComparisonTableBlock, type ComparisonGroup, type ComparisonPlan } from "@/registry/blocks/comparison-table-block/component";
import { CtaAmbientBanner } from "@/registry/blocks/cta-ambient-banner/component";
import {
  PricingMatrix,
  type PricingSelection,
  type PricingSkuId,
  type UiPlanCycle,
} from "@/registry/blocks/pricing-matrix/component";

const SKU_LABEL: Partial<Record<PricingSkuId, string>> = {
  free: "开源免费",
  "blocks-yearly": "Pro 区块与整页（年度）",
  "blocks-lifetime": "Pro 区块与整页（买断）",
  "ui-yearly": "Pro 区块与整页（年度）",
  "ui-lifetime": "Pro 区块与整页（买断）",
  bundle: "Pro 全量含模板",
};

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function PricingPage() {
  const [cycle, setCycle] = React.useState<UiPlanCycle>("lifetime");
  const [note, setNote] = React.useState("");

  const counts = React.useMemo(() => {
    const proItems = CATALOG_ITEMS.filter((item) => item.tier === "pro");
    return {
      freeCount: CATALOG_ITEMS.length - proItems.length,
      blocksProCount: getItemsBySection("blocks").filter((item) => item.tier === "pro").length,
    };
  }, []);

  const blocksPrice = cycle === "yearly" ? PRICES.blocksYearly : PRICES.blocksLifetime;
  const blocksPeriod = cycle === "yearly" ? "/ 年" : "买断";

  const plans: ComparisonPlan[] = [
    { id: "free", name: "开源免费", price: "¥0", action: { label: "查看范围", onClick: () => jump("page-compare") } },
    {
      id: "blocks",
      name: "区块与整页",
      price: yuan(blocksPrice),
      period: blocksPeriod,
      highlight: true,
      action: { label: "选择此档", onClick: () => setNote(cycle === "yearly" ? "已选择 Pro 区块与整页（年度）" : "已选择 Pro 区块与整页（买断）") },
    },
    {
      id: "bundle",
      name: "全量含模板",
      price: yuan(PRICES.bundle),
      period: "买断",
      action: { label: "选择此档", onClick: () => setNote("已选择 Pro 全量含模板") },
    },
  ];

  const groups: ComparisonGroup[] = [
    {
      id: "catalog",
      label: "目录",
      rows: [
        { id: "free", label: `免费组件 ${counts.freeCount} 个`, values: { free: true, blocks: true, bundle: true } },
        { id: "blocks", label: `Pro 区块 ${counts.blocksProCount} 个`, values: { free: false, blocks: true, bundle: true } },
        { id: "pages", label: `完整单页 ${PAGES.length} 套`, values: { free: false, blocks: true, bundle: true } },
        { id: "templates", label: `整站模板 ${TEMPLATES.length} 套`, values: { free: false, blocks: false, bundle: true } },
      ],
    },
    {
      id: "delivery",
      label: "安装与更新",
      rows: [
        { id: "public", label: "公开清单直接安装", values: { free: true, blocks: false, bundle: false } },
        { id: "private", label: "私有源安装实现", values: { free: false, blocks: true, bundle: true } },
        {
          id: "updates",
          label: "后续更新",
          values: { free: "MIT 仓库", blocks: cycle === "yearly" ? "一年" : "买断后长期", bundle: "买断后长期" },
        },
      ],
    },
  ];

  const onSelectPlan = (selection: PricingSelection) => {
    setNote(`已选择 ${SKU_LABEL[selection.sku] ?? selection.sku}`);
  };

  const questions = [
    {
      id: "diff",
      q: "三档分别包含什么？",
      a: `开源免费包含 ${counts.freeCount} 个组件。Pro 区块与整页包含 ${counts.blocksProCount} 个 Pro 区块和 ${PAGES.length} 套完整单页。Pro 全量含模板再包含 ${TEMPLATES.length} 套整站模板。`,
    },
    {
      id: "cycle",
      q: "年度和买断怎么分？",
      a: `区块档年度 ${yuan(PRICES.blocksYearly)}，买断 ${yuan(PRICES.blocksLifetime)}。按年付两年是 ${yuan(PRICES.blocksYearly * 2)}，高于一次买断。全量只有买断，${yuan(PRICES.bundle)}。`,
    },
    {
      id: "seats",
      q: "团队席位怎么算？",
      a: "个人是 1 个席位。团队从 2 席起，2–4 席 8 折，5–9 席 7 折，10 席及以上 6 折，最多 50 席。总价按折后单价乘席位数。",
    },
    {
      id: "install",
      q: "完整单页怎么安装？",
      a: "单页不单独发一个包。按详情页里的区块清单，用私有源和 LINYI_PRO_TOKEN 逐个安装，再按页面顺序排好。",
    },
  ];

  return (
    <div className="min-w-0 overflow-x-clip bg-canvas text-fg">
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">定价与授权</h1>

        <div id="page-plans">
          <PricingMatrix
            mode="three-tier"
            title="授权方案"
            blocksYearly={PRICES.blocksYearly}
            blocksLifetime={PRICES.blocksLifetime}
            bundleLifetime={PRICES.bundle}
            blocksProCount={counts.blocksProCount}
            pagesCount={PAGES.length}
            templatesCount={TEMPLATES.length}
            freeComponents={counts.freeCount}
            uiCycle={cycle}
            onUiCycleChange={setCycle}
            onSelectPlan={onSelectPlan}
          />
          <p role="status" className={note ? "mt-3 text-xs text-fg-secondary" : "sr-only"}>
            {note}
          </p>
        </div>

        <div id="page-compare">
          <ComparisonTableBlock title="各档包含范围" plans={plans} groups={groups} stickyTop="4.5rem" />
        </div>

        <section className="space-y-4" aria-labelledby="page-faq-title">
          <h2 id="page-faq-title" className="text-2xl font-semibold tracking-tight">
            常见问题
          </h2>
          <Accordion>
            {questions.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <CtaAmbientBanner
          title="选定一档后，再去核验授权"
          description="这一页只比较范围和价格。静态预览站不会发出授权码。"
          primaryAction={{ label: "回到方案", onClick: () => jump("page-plans") }}
          secondaryAction={{ label: "看包含范围", onClick: () => jump("page-compare") }}
        />
      </div>
    </div>
  );
}
