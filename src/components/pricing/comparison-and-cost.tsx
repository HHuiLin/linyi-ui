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
    uiYearly: CellVal;
    uiLifetime: CellVal;
    orientalKit: CellVal;
    aiKit: CellVal;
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

type PlanKey = "uiYearly" | "uiLifetime" | "orientalKit" | "aiKit" | "bundle";

interface PlanColumn {
  key: PlanKey;
  sku: Exclude<PricingSkuId, "free">;
  name: string;
  short: string;
  price: string;
  btn: "ui-btn ui-btn-default" | "ui-btn ui-btn-solid" | "lg-btn lg-accent btn-beam";
  featured?: boolean;
}

/** Single source of truth for both the desktop table and the mobile focus view. */
const PLANS: PlanColumn[] = [
  { key: "uiYearly", sku: "ui-yearly", name: "UI 年度", short: "UI 年度", price: `一年 ${yuan(PRICES.uiYearly)}`, btn: "ui-btn ui-btn-default" },
  { key: "uiLifetime", sku: "ui-lifetime", name: "UI 买断", short: "UI 买断", price: `一次 ${yuan(PRICES.uiLifetime)}`, btn: "ui-btn ui-btn-default" },
  { key: "orientalKit", sku: "oriental-kit", name: "东方雅集", short: "东方", price: `一次 ${yuan(PRICES.oriental)}`, btn: "ui-btn ui-btn-default" },
  { key: "aiKit", sku: "ai-kit", name: "AI 套件", short: "AI", price: `一次 ${yuan(PRICES.ai)}`, btn: "ui-btn ui-btn-solid" },
  { key: "bundle", sku: "bundle", name: "全量合集", short: "全量", price: `一次 ${yuan(PRICES.bundle)}`, btn: "lg-btn lg-accent btn-beam", featured: true },
];
const BUNDLE = PLANS[PLANS.length - 1];

export interface LicenseComparisonTableProps {
  freeCount?: number;
  uiProCount: number;
  orientalProCount: number;
  aiProCount: number;
  onSelectPlan?: (sku: Exclude<PricingSkuId, "free">) => void;
}

export function LicenseComparisonTable({
  freeCount = 87,
  uiProCount,
  orientalProCount,
  aiProCount,
  onSelectPlan,
}: LicenseComparisonTableProps) {
  const [focus, setFocus] = useState<PlanKey>("uiLifetime");
  const focusPlan = PLANS.find((p) => p.key === focus) ?? BUNDLE;

  const groups: MatrixGroup[] = [
    {
      title: "组件与区块目录",
      rows: [
        {
          feature: `基础原语与开源体验组件（MIT ${freeCount} 个）`,
          uiYearly: true,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
        {
          feature: `动效组件与业务区块 Pro（${uiProCount} 个）`,
          uiYearly: true,
          uiLifetime: true,
          orientalKit: false,
          aiKit: false,
          bundle: true,
        },
        {
          feature: `东方雅集历代器物与材质 Pro（${orientalProCount} 个）`,
          uiYearly: false,
          uiLifetime: false,
          orientalKit: true,
          aiKit: false,
          bundle: true,
        },
        {
          feature: `AI 代理高阶组件 Pro（${aiProCount} 个）`,
          uiYearly: false,
          uiLifetime: false,
          orientalKit: false,
          aiKit: true,
          bundle: true,
        },
        {
          feature: "完整整站模板（官网 / 东方器物 / 代理工作台 / 控制台）",
          uiYearly: false,
          uiLifetime: "2 套",
          orientalKit: "1 套 + 五代材质",
          aiKit: "1 套",
          bundle: "全部 4 套",
        },
        {
          feature: "四套主题预设与代理配置",
          uiYearly: false,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
      ],
    },
    {
      title: "交付与授权范围",
      rows: [
        {
          feature: "标准 shadcn CLI 与完整本地源码交付",
          uiYearly: true,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
        {
          feature: "个人与客户商业项目数量",
          uiYearly: "不限",
          uiLifetime: "不限",
          orientalKit: "不限",
          aiKit: "不限",
          bundle: "不限",
        },
        {
          feature: "后续新增 Pro 组件更新",
          uiYearly: "1 年内",
          uiLifetime: "UI 长期更新",
          orientalKit: "东方长期更新",
          aiKit: "AI 长期更新",
          bundle: "全量长期更新",
        },
        {
          feature: "团队多席位阶梯折扣与商用授权",
          uiYearly: "2–50 席",
          uiLifetime: "2–50 席",
          orientalKit: "2–50 席",
          aiKit: "2–50 席",
          bundle: "2–50 席",
        },
        {
          feature: "GitHub Issue 反馈与文档同步",
          uiYearly: true,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
      ],
    },
  ];

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">授权对比</h2>

      {/* ≥ md: full comparison table, fits without horizontal scrolling */}
      <div className="lacquer-panel rounded-panel overflow-hidden hidden md:block">
        <div className="grid grid-cols-14 border-b border-line text-xs">
          <div className="col-span-4 px-5 py-4 font-medium text-fg-secondary flex items-end">能力项</div>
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
              <div key={row.feature} className="grid grid-cols-14 items-stretch text-xs border-b border-line">
                <div className="col-span-4 px-5 py-3.5 text-fg flex items-center">{row.feature}</div>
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

        <div className="grid grid-cols-14 items-stretch text-xs">
          <div className="col-span-4 px-5 py-4" />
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
