"use client";

import { useState } from "react";
import { PRICES, yuan } from "@/data/pricing";
import { motion } from "motion/react";
import { Check, Minus } from "lucide-react";
import type { PricingSkuId } from "@/registry/blocks/pricing-matrix/component";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { EASE_OUT } from "@/lib/motion";

const COST_BENCHMARKS = [
  { item: "外包单页视觉与动效定制", cost: "¥8,000" },
  { item: "自建基础设计系统与交互原语", cost: "¥35,000" },
  { item: "订阅制组件库年费", cost: "¥2,400 / 年" },
  { item: "前端工程师一周组件研发工时", cost: "¥10,000" },
] as const;

export function CostReplacementCard() {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">成本参考</h2>

      <div className="specimen-panel p-2">
        <div className="rounded-well border border-line-well bg-surface-2 overflow-hidden">
          {COST_BENCHMARKS.map((row) => (
            <div
              key={row.item}
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 border-b border-line text-xs"
            >
              <span className="text-fg">{row.item}</span>
              <span className="font-mono-num text-fg-secondary flex-shrink-0">{row.cost}</span>
            </div>
          ))}

          <div
            data-theme="obsidian"
            className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4"
            style={{
              background: "var(--bg-surface)",
              color: "var(--fg-primary)",
            }}
          >
            <span className="text-xs font-semibold">Linyi Pro 全量合集（一次买断）</span>
            <span className="font-mono-num text-xl font-semibold" style={{ color: "var(--accent)" }}>
              {yuan(PRICES.bundle)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

type CellVal = boolean | string;

interface MatrixGroup {
  title: string;
  rows: {
    feature: string;
    free: CellVal;
    blocks: CellVal;
    bundle: CellVal;
  }[];
}

function renderCell(val: CellVal, accent = false) {
  if (val === true) {
    return (
      <Check
        className="w-4 h-4 mx-auto"
        style={{ color: accent ? "var(--accent)" : "var(--fg-primary)" }}
        aria-label="支持"
      />
    );
  }
  if (val === false) {
    return <Minus className="w-3.5 h-3.5 mx-auto opacity-30" aria-label="不包含" />;
  }
  return (
    <span
      className="font-mono-num text-[11px]"
      style={{ color: accent ? "var(--accent)" : "var(--fg-secondary)" }}
    >
      {val}
    </span>
  );
}

type PlanKey = "free" | "blocks" | "bundle";

interface PlanColumn {
  key: PlanKey;
  sku: PricingSkuId;
  name: string;
  short: string;
  price: string;
  btn: "ui-btn ui-btn-default" | "ui-btn ui-btn-solid" | "lg-btn lg-accent btn-beam";
  featured?: boolean;
}

/** Single source of truth for both the desktop table and the mobile focus view. */
const PLANS: PlanColumn[] = [
  { key: "free", sku: "free", name: "开源免费", short: "免费", price: "¥0", btn: "ui-btn ui-btn-default" },
  { key: "blocks", sku: "blocks-lifetime", name: "Pro 区块与整页", short: "区块", price: `一次 ${yuan(PRICES.blocksLifetime)}`, btn: "ui-btn ui-btn-default" },
  { key: "bundle", sku: "bundle", name: "Pro 全量含模板", short: "全量", price: `一次 ${yuan(PRICES.bundle)}`, btn: "lg-btn lg-accent btn-beam", featured: true },
];
const BUNDLE = PLANS[PLANS.length - 1];

export interface LicenseComparisonTableProps {
  freeCount?: number;
  blocksProCount?: number;
  pagesCount?: number;
  templatesCount?: number;
  /** 旧调用仍可传入，三档表不再使用这些分项 */
  uiProCount?: number;
  orientalProCount?: number;
  aiProCount?: number;
  onSelectPlan?: (sku: PricingSkuId) => void;
}

export function LicenseComparisonTable({
  freeCount = 113,
  blocksProCount = 15,
  pagesCount = 0,
  templatesCount = 4,
  onSelectPlan,
}: LicenseComparisonTableProps) {
  const [focus, setFocus] = useState<PlanKey>("blocks");
  const focusPlan = PLANS.find((p) => p.key === focus) ?? BUNDLE;

  const groups: MatrixGroup[] = [
    {
      title: "组件与区块目录",
      rows: [
        {
          feature: `免费组件（MIT ${freeCount} 个）`,
          free: true,
          blocks: true,
          bundle: true,
        },
        {
          feature: `Pro 区块（${blocksProCount} 个）与完整单页${pagesCount > 0 ? `（${pagesCount} 套）` : ""}`,
          free: false,
          blocks: true,
          bundle: true,
        },
        {
          feature: `整站模板（${templatesCount} 套）`,
          free: false,
          blocks: false,
          bundle: true,
        },
        {
          feature: "四套主题预设与 MCP",
          free: true,
          blocks: true,
          bundle: true,
        },
      ],
    },
    {
      title: "交付与授权范围",
      rows: [
        {
          feature: "公开清单可直接安装源码",
          free: true,
          blocks: false,
          bundle: false,
        },
        {
          feature: "私有源安装 Pro 实现",
          free: false,
          blocks: true,
          bundle: true,
        },
        {
          feature: "后续更新",
          free: "MIT 仓库",
          blocks: "年度一年 / 买断长期",
          bundle: "买断后长期更新",
        },
        {
          feature: "团队席位",
          free: "不限",
          blocks: "2–50 席",
          bundle: "2–50 席",
        },
      ],
    },
  ];

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">授权对比</h2>

      {/* ≥ md: full comparison table, fits without horizontal scrolling */}
      <div className="lacquer-panel rounded-panel overflow-hidden hidden md:block">
        <div className="grid grid-cols-12 border-b border-line text-xs">
          <div className="col-span-6 px-5 py-4 font-medium text-fg-secondary flex items-end">能力项</div>
          {PLANS.map((plan) => (
            <div
              key={plan.key}
              className={`col-span-2 px-2 py-4 text-center space-y-1 ${plan.featured ? "border-l border-accent-border" : ""}`}
              style={plan.featured ? { background: "var(--accent-soft)" } : undefined}
            >
              <div className={`font-semibold ${plan.featured ? "text-accent" : "text-fg"}`}>{plan.name}</div>
              <div className={`font-mono-num text-[11px] ${plan.featured ? "text-fg" : "text-fg-muted"}`}>{plan.price}</div>
            </div>
          ))}
        </div>

        {groups.map((group) => (
          <div key={group.title}>
            <div
              className="px-5 py-2 font-mono-num text-[11px] font-medium border-b border-line"
              style={{ background: "var(--bg-surface-2)", color: "var(--fg-secondary)" }}
            >
              {group.title}
            </div>
            {group.rows.map((row) => (
              <div key={row.feature} className="grid grid-cols-12 items-stretch text-xs border-b border-line">
                <div className="col-span-6 px-5 py-3.5 text-fg flex items-center">{row.feature}</div>
                {PLANS.map((plan) => (
                  <div
                    key={plan.key}
                    className={`col-span-2 px-2 py-3.5 text-center flex items-center justify-center ${plan.featured ? "border-l border-accent-border" : ""}`}
                    style={plan.featured ? { background: "var(--accent-soft)" } : undefined}
                  >
                    {renderCell(row[plan.key], plan.featured)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}

        <div className="grid grid-cols-12 items-stretch text-xs">
          <div className="col-span-6 px-5 py-4" />
          {PLANS.map((plan) => (
            <div
              key={plan.key}
              className={`col-span-2 px-2 py-4 flex items-center justify-center ${plan.featured ? "border-l border-accent-border" : ""}`}
              style={plan.featured ? { background: "var(--accent-soft)" } : undefined}
            >
              <button
                type="button"
                onClick={() => onSelectPlan?.(plan.sku)}
                className={`${plan.btn} h-8 px-3.5 text-[11px]`}
                aria-label={`选择${plan.name}`}
              >
                <span>选择</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* < md: pick one plan, compare it against Pro 全量 — no horizontal scrolling */}
      <div className="lacquer-panel rounded-panel overflow-hidden md:hidden">
        <div className="p-3 border-b border-line">
          <SpringTabs
            layoutId="sku-mobile-plan"
            ariaLabel="选择要对比的方案"
            variant="segmented"
            options={PLANS.map((p) => ({ id: p.key, label: p.short }))}
            value={focus}
            onChange={setFocus}
          />
        </div>

        <div className="flex items-end gap-2 px-4 py-3 border-b border-line text-xs">
          <div className="flex-1 font-medium text-fg-secondary">能力项</div>
          <div className="w-[76px] text-center space-y-0.5">
            <div className="font-semibold text-fg">{focusPlan.name}</div>
            <div className="font-mono-num text-[10px] text-fg-muted">{focusPlan.price}</div>
          </div>
          {!focusPlan.featured && (
            <div className="w-[76px] text-center space-y-0.5">
              <div className="font-semibold text-accent">{BUNDLE.name}</div>
              <div className="font-mono-num text-[10px] text-fg">{BUNDLE.price}</div>
            </div>
          )}
        </div>

        <motion.div key={focus} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={EASE_OUT}>
          {groups.map((group) => (
            <div key={group.title}>
              <div
                className="px-4 py-2 font-mono-num text-[11px] font-medium border-b border-line"
                style={{ background: "var(--bg-surface-2)", color: "var(--fg-secondary)" }}
              >
                {group.title}
              </div>
              {group.rows.map((row) => (
                <div key={row.feature} className="flex items-center gap-2 px-4 py-3 text-xs border-b border-line">
                  <div className="flex-1 min-w-0 text-fg leading-relaxed">{row.feature}</div>
                  <div className="w-[76px] flex-shrink-0 text-center">{renderCell(row[focusPlan.key], focusPlan.featured)}</div>
                  {!focusPlan.featured && (
                    <div className="w-[76px] flex-shrink-0 text-center">{renderCell(row.bundle, true)}</div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </motion.div>

        <div className="flex gap-2 p-3">
          <button
            type="button"
            onClick={() => onSelectPlan?.(focusPlan.sku)}
            className={`${focusPlan.btn} flex-1 h-control-md text-xs`}
          >
            <span>选择{focusPlan.name}</span>
          </button>
          {!focusPlan.featured && (
            <button
              type="button"
              onClick={() => onSelectPlan?.(BUNDLE.sku)}
              className={`${BUNDLE.btn} flex-1 h-control-md text-xs`}
            >
              <span>选择{BUNDLE.name}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
