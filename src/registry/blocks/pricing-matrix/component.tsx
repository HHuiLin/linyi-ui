"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  INSTANT_TRANSITION,
  SPRING_SNAPPY,
} from "@/lib/motion";

export type PricingAudience = "individual" | "team";
export type UiPlanCycle = "yearly" | "lifetime";
export type PricingSkuId =
  | "ui-yearly"
  | "ui-lifetime"
  | "bundle"
  | "oriental-kit"
  | "ai-kit"
  | "free"
  | "blocks-yearly"
  | "blocks-lifetime";

export interface PricingSelection {
  sku: PricingSkuId;
  audience: PricingAudience;
  seats: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PricingMatrixPrices {
  uiYearly: number;
  uiLifetime: number;
  orientalLifetime: number;
  aiLifetime: number;
  bundleLifetime: number;
}

export interface PricingMatrixProps {
  title?: string;
  currencySymbol?: string;
  prices?: Partial<PricingMatrixPrices>;
  uiProCount?: number;
  orientalProCount?: number;
  aiProCount?: number;
  orientalTotalCount?: number;
  aiTotalCount?: number;
  freeComponents?: number;
  proUnlocked?: boolean;
  audience?: PricingAudience;
  defaultAudience?: PricingAudience;
  onAudienceChange?: (audience: PricingAudience) => void;
  uiCycle?: UiPlanCycle;
  defaultUiCycle?: UiPlanCycle;
  onUiCycleChange?: (cycle: UiPlanCycle) => void;
  seats?: number;
  defaultSeats?: number;
  onSeatsChange?: (seats: number) => void;
  selectedSku?: PricingSkuId | null;
  onSelectPlan?: (selection: PricingSelection) => void;
  compact?: boolean;
  className?: string;
  mode?: "three-tier" | "legacy";
  blocksProCount?: number;
  pagesCount?: number;
  templatesCount?: number;
  blocksYearly?: number;
  blocksLifetime?: number;
  bundleLifetime?: number;
}

const DEFAULT_BASE_PRICES: PricingMatrixPrices = {
  uiYearly: 699,
  uiLifetime: 999,
  orientalLifetime: 799,
  aiLifetime: 799,
  bundleLifetime: 1199,
};

const SEAT_TIERS = [
  { min: 2, max: 4, discount: 0.2, label: "2–4 席", badge: "8 折" },
  { min: 5, max: 9, discount: 0.3, label: "5–9 席", badge: "7 折" },
  { min: 10, max: 50, discount: 0.4, label: "10+ 席", badge: "6 折" },
] as const;

function getTeamDiscount(seats: number): number {
  if (seats >= 10) return 0.4;
  if (seats >= 5) return 0.3;
  return 0.2;
}

export function PricingMatrix({
  title = "授权方案",
  currencySymbol = "¥",
  prices,
  uiProCount = 18,
  orientalProCount = 13,
  aiProCount = 10,
  orientalTotalCount = 22,
  aiTotalCount = 19,
  freeComponents = 221,
  proUnlocked = false,
  audience: controlledAudience,
  defaultAudience = "individual",
  onAudienceChange,
  uiCycle: controlledUiCycle,
  defaultUiCycle = "lifetime",
  onUiCycleChange,
  seats: controlledSeats,
  defaultSeats = 5,
  onSeatsChange,
  selectedSku: controlledSelectedSku,
  onSelectPlan,
  compact = false,
  className,
  mode = "legacy",
  blocksProCount = 37,
  pagesCount = 6,
  templatesCount = 8,
  blocksYearly = 599,
  blocksLifetime = 899,
  bundleLifetime = 1199,
}: PricingMatrixProps) {
  const uid = React.useId();
  const reduce = !!useReducedMotion();
  const [internalAudience, setInternalAudience] = React.useState<PricingAudience>(defaultAudience);
  const [internalUiCycle, setInternalUiCycle] = React.useState<UiPlanCycle>(defaultUiCycle);
  const [internalSeats, setInternalSeats] = React.useState<number>(defaultSeats);
  const [internalSelectedSku, setInternalSelectedSku] = React.useState<PricingSkuId | null>(null);

  const audience = controlledAudience ?? internalAudience;
  const uiCycle = controlledUiCycle ?? internalUiCycle;
  const seats = controlledSeats ?? internalSeats;
  const selectedSku = controlledSelectedSku !== undefined ? controlledSelectedSku : internalSelectedSku;

  const resolvedPrices: PricingMatrixPrices = {
    ...DEFAULT_BASE_PRICES,
    ...prices,
  };

  const setAudience = (next: PricingAudience) => {
    if (controlledAudience === undefined) setInternalAudience(next);
    onAudienceChange?.(next);
  };

  const setUiCycle = (next: UiPlanCycle) => {
    if (controlledUiCycle === undefined) setInternalUiCycle(next);
    onUiCycleChange?.(next);
  };

  const setSeats = (next: number) => {
    if (controlledSeats === undefined) setInternalSeats(next);
    onSeatsChange?.(next);
  };

  const clampedSeats = Math.max(2, Math.min(50, seats));
  const multiplier = audience === "team" ? 1 - getTeamDiscount(clampedSeats) : 1;
  const activeSeats = audience === "team" ? clampedSeats : 1;

  const calc = (base: number) => {
    const unit = Math.round(base * multiplier);
    return { unit, total: unit * activeSeats };
  };

  const uiPrice = calc(
    uiCycle === "yearly" ? resolvedPrices.uiYearly : resolvedPrices.uiLifetime
  );
  const bundlePrice = calc(resolvedPrices.bundleLifetime);
  const orientalPrice = calc(resolvedPrices.orientalLifetime);
  const aiPrice = calc(resolvedPrices.aiLifetime);
  const separateTotal =
    calc(resolvedPrices.uiLifetime).total + orientalPrice.total + aiPrice.total;
  const bundleDiff = Math.max(0, separateTotal - bundlePrice.total);

  const handleSelect = (sku: PricingSkuId, unitPrice: number, totalPrice: number) => {
    if (controlledSelectedSku === undefined) setInternalSelectedSku(sku);
    onSelectPlan?.({
      sku,
      audience,
      seats: sku === "free" ? 1 : activeSeats,
      unitPrice,
      totalPrice,
    });
  };

  if (mode === "three-tier") {
    const blocksBase = uiCycle === "yearly" ? blocksYearly : blocksLifetime;
    const blocksQuote = calc(blocksBase);
    const bundleQuote = calc(bundleLifetime);
    const blockSku: PricingSkuId = uiCycle === "yearly" ? "blocks-yearly" : "blocks-lifetime";
    const pageLine = pagesCount > 0 ? `${pagesCount} 套完整单页` : "完整单页";
    const cards: {
      id: PricingSkuId;
      name: string;
      price: number;
      unit: string;
      featured?: boolean;
      features: string[];
      extra?: React.ReactNode;
    }[] = [
      {
        id: "free",
        name: "开源免费",
        price: 0,
        unit: "MIT",
        features: [`全部 ${freeComponents} 个免费组件`, "浅色与深色", "MCP 与公开清单"],
      },
      {
        id: blockSku,
        name: "Pro 区块与整页",
        price: blocksQuote.total,
        unit: uiCycle === "yearly" ? "/年" : "买断",
        features: [`全部 ${blocksProCount} 个 Pro 区块`, pageLine, uiCycle === "yearly" ? "一年内更新" : "买断后长期更新"],
        extra: (
          <div role="tablist" aria-label="区块档周期" className="inline-flex rounded-pill border border-line bg-well p-0.5 text-[11px]">
            {(
              [
                ["yearly", "年度"],
                ["lifetime", "买断"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={uiCycle === id}
                onClick={() => setUiCycle(id)}
                className={cn(
                  "min-h-7 rounded-pill px-2.5",
                  uiCycle === id ? "bg-surface text-fg" : "text-fg-secondary"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ),
      },
      {
        id: "bundle",
        name: "Pro 全量含模板",
        price: bundleQuote.total,
        unit: "买断",
        featured: true,
        features: ["全部 Pro 区块与完整单页", `全部 ${templatesCount} 套整站模板`, "买断后长期更新"],
      },
    ];

    if (compact) {
      return (
        <div className={cn("w-full max-w-[280px] space-y-2", className)}>
          <div className="flex items-center justify-between rounded-pill border border-line bg-surface px-2.5 py-1 text-[10px]">
            <span className="font-medium text-fg">三档方案</span>
            <span className="font-mono-num text-accent">免费 / 区块 / 全量</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {cards.map((card) => (
              <div
                key={card.name}
                className={cn(
                  "rounded-[10px] border px-2 py-1.5",
                  card.featured ? "border-accent-border bg-inverse text-fg-inverse" : "border-line bg-surface"
                )}
              >
                <div className={cn("text-[9px]", card.featured ? "text-accent" : "text-fg-muted")}>{card.name}</div>
                <div className="font-mono-num text-[11px] font-semibold">
                  {currencySymbol}
                  {card.id === "free" ? 0 : card.id === "bundle" ? bundleQuote.unit : blocksQuote.unit}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className={cn("w-full space-y-5", className)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-fg">{title}</h2>
          <div role="tablist" aria-label="授权对象" className="inline-flex rounded-pill border border-line bg-surface p-0.5 text-xs">
            {(
              [
                ["individual", "个人"],
                ["team", "团队"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={audience === id}
                onClick={() => setAudience(id)}
                className={cn(
                  "min-h-8 rounded-pill px-3",
                  audience === id ? "bg-inverse text-fg-inverse" : "text-fg-secondary"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {audience === "team" && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-fg-secondary">席位 {clampedSeats}</span>
            <input
              type="range"
              min={2}
              max={50}
              step={1}
              value={clampedSeats}
              onChange={(e) => setSeats(Number(e.target.value))}
              aria-label="团队席位数"
              className="spec-slider w-full max-w-xs"
            />
            <span className="font-mono-num text-[11px] text-fg-muted">2–4 席 8 折 · 5–9 席 7 折 · 10 席以上 6 折</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {cards.map((card) => (
            <div key={card.name} className={cn("lacquer-panel rounded-panel p-2 flex flex-col", card.featured && "ring-1 ring-accent-border")}>
              <div className="flex flex-1 flex-col justify-between rounded-well border border-line-well bg-surface-2 p-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-fg">{card.name}</span>
                    {card.extra}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono-num text-3xl font-semibold text-fg">
                      {currencySymbol}
                      {card.price.toLocaleString("zh-CN")}
                    </span>
                    <span className="text-xs text-fg-muted">{card.unit}</span>
                  </div>
                  <ul className="space-y-2">
                    {card.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-xs text-fg-secondary">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fg" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelect(card.id, card.id === "bundle" ? bundleQuote.unit : card.id === "free" ? 0 : blocksQuote.unit, card.price)}
                  className={cn("mt-6 h-control-md text-xs", card.featured ? "lg-btn lg-accent btn-beam" : "ui-btn ui-btn-default")}
                >
                  <span>{card.id === "free" ? "查看组件" : proUnlocked ? "已授权" : "选择此档"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] space-y-2", className)}>
        <div className="flex items-center justify-between rounded-pill border border-line bg-surface px-2.5 py-1 text-[10px]">
          <span className="font-medium text-fg">4 组方案</span>
          <span className="font-mono-num text-accent">个人 / 团队</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-[10px] border border-line bg-surface px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[9px] text-fg-muted">UI 版</span>
            <span className="font-mono-num text-[11px] font-semibold text-fg">¥{resolvedPrices.uiLifetime}</span>
          </div>
          <div className="rounded-[10px] border border-accent-border bg-inverse px-2.5 py-1.5 text-fg-inverse flex items-center justify-between">
            <span className="text-[9px] text-accent">全量</span>
            <span className="font-mono-num text-[11px] font-semibold">¥{resolvedPrices.bundleLifetime}</span>
          </div>
          <div className="rounded-[10px] border border-accent-border/60 bg-accent-soft/60 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[9px] text-accent font-medium">东方雅集</span>
            <span className="font-mono-num text-[11px] font-semibold text-fg">¥{resolvedPrices.orientalLifetime}</span>
          </div>
          <div className="rounded-[10px] border border-line bg-surface px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[9px] text-fg-muted">AI 套件</span>
            <span className="font-mono-num text-[11px] font-semibold text-fg">¥{resolvedPrices.aiLifetime}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight text-fg">{title}</h2>

        <div
          role="tablist"
          aria-label="授权对象"
          className="inline-flex items-center rounded-pill border border-line bg-well p-1"
        >
          {(
            [
              { id: "individual", label: "个人（1 席位）" },
              { id: "team", label: "团队（多席位）" },
            ] as const
          ).map((tab) => {
            const active = audience === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAudience(tab.id)}
                className={cn(
                  "relative rounded-pill px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                  active ? "text-fg" : "text-fg-secondary hover:text-fg"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`pricing-matrix-audience-pill-${uid}`}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Seat Slider (Recalculates All 4 Paid SKUs) */}
      <AnimatePresence initial={false}>
        {audience === "team" && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduce ? { opacity: 1, transition: FADE_REDUCED_IN } : { opacity: 1, height: "auto", transition: EASE_OUT }}
            exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : { opacity: 0, height: 0, transition: EASE_LEAVE }}
            className="overflow-hidden"
          >
            <div className="lacquer-panel rounded-panel p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label htmlFor="team-seat-count" className="text-xs font-medium text-fg">
                    团队席位
                  </label>
                  <input
                    id="team-seat-count"
                    type="number"
                    min={2}
                    max={50}
                    value={clampedSeats}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      if (!Number.isNaN(next)) setSeats(next);
                    }}
                    className="w-16 rounded-control border border-line-strong bg-well px-2.5 py-1 text-center font-mono-num text-xs font-medium text-fg outline-none focus:border-accent"
                  />
                  <span className="font-mono-num text-xs text-fg-secondary">
                    全量合集 ¥{bundlePrice.unit}/席
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {SEAT_TIERS.map((tier) => {
                    const active = clampedSeats >= tier.min && clampedSeats <= tier.max;
                    return (
                      <button
                        key={tier.label}
                        type="button"
                        onClick={() => setSeats(tier.min)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors",
                          active
                            ? "border-accent-border bg-accent-soft text-accent"
                            : "border-line bg-surface-2 text-fg-secondary hover:border-line-strong"
                        )}
                      >
                        <span>{tier.label}</span>
                        <span className="font-mono-num opacity-80">{tier.badge}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num text-[11px] text-fg-muted">2</span>
                <input
                  type="range"
                  min={2}
                  max={50}
                  step={1}
                  value={clampedSeats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  aria-label="团队席位数"
                  className="spec-slider w-full"
                />
                <span className="font-mono-num text-[11px] text-fg-muted">50</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 Paid Product SKUs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {/* SKU 1: UI & Blocks (With In-Card Yearly / Lifetime Switch) */}
        <div className="lacquer-panel rounded-panel p-2 flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-well border border-line-well bg-surface-2 p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fg">UI 与区块版</span>

                <div
                  role="tablist"
                  aria-label="UI 版周期"
                  className="inline-flex items-center rounded-pill border border-line bg-well p-0.5 text-[11px]"
                >
                  {(
                    [
                      { id: "yearly", label: "年度" },
                      { id: "lifetime", label: "买断" },
                    ] as const
                  ).map((opt) => {
                    const active = uiCycle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setUiCycle(opt.id)}
                        className={cn(
                          "relative inline-flex h-7 items-center rounded-pill px-3 font-medium cursor-pointer transition-colors",
                          active ? "text-fg" : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`sku-ui-cycle-pill-${uid}`}
                            transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                            className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-baseline gap-2 border-b border-line pb-5">
                <span className="font-mono-num text-4xl font-semibold tracking-tight text-fg">
                  {currencySymbol}{uiPrice.total.toLocaleString()}
                </span>
                <span className="font-mono-num text-xs text-fg-muted">
                  {uiCycle === "yearly"
                    ? audience === "team"
                      ? `/ 年（¥${uiPrice.unit}/席）`
                      : "/ 年"
                    : audience === "team"
                    ? `买断（¥${uiPrice.unit}/席）`
                    : "一次买断"}
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-fg-secondary">
                {[
                  `${uiProCount} 个动效组件与业务区块源码`,
                  "WebGL 折射透镜、金属卡、双栏首屏与特性网格",
                  "定价矩阵、工时估算、认证面板、工作区设置与更新日志",
                  uiCycle === "lifetime"
                    ? "含 2 套整站模板（AI 产品官网 + SaaS 控制台）"
                    : "授权期内 UI 与区块更新（不含整站模板与 AI 套件）",
                  uiCycle === "lifetime"
                    ? "含浅色、深色与后续 UI 组件长期更新"
                    : "标准 shadcn CLI 安装与本地源码归属",
                  audience === "team"
                    ? `${activeSeats} 席位团队内部与客户商用授权`
                    : "个人与商业项目不限数量",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-fg-muted"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSelect(
                  uiCycle === "yearly" ? "ui-yearly" : "ui-lifetime",
                  uiPrice.unit,
                  uiPrice.total
                )
              }
              className="ui-btn ui-btn-default mt-7 h-control-lg w-full text-xs"
            >
              <span>
                {selectedSku === (uiCycle === "yearly" ? "ui-yearly" : "ui-lifetime")
                  ? "已选择 UI 与区块版"
                  : uiCycle === "yearly"
                  ? `选择 UI 年度 · ¥${uiPrice.total.toLocaleString()}`
                  : `选择 UI 买断 · ¥${uiPrice.total.toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>

        {/* SKU 2: All-Access Pro Bundle (Center Obsidian Featured Card) */}
        <div
          data-theme="obsidian"
          className="relative rounded-panel border border-accent-border bg-well p-2 flex flex-col overflow-hidden"
        >
          <div className="relative flex flex-1 flex-col justify-between rounded-well border border-line bg-surface text-fg p-5 sm:p-6 overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255, 252, 245, 0.16) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <span>Pro 全量合集</span>
                  <span className="font-mono-num rounded-[5px] border border-accent-border bg-accent-soft px-1.5 py-[2px] text-[10px] font-medium text-accent">
                    UI + 东方 + AI
                  </span>
                </span>

                <span className="font-mono-num text-[11px] opacity-70">
                  较分购省 ¥{bundleDiff.toLocaleString()}
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 border-b border-line pb-5">
                <span className="font-mono-num text-4xl font-semibold tracking-tight">
                  ¥{bundlePrice.total.toLocaleString()}
                </span>
                <span className="font-mono-num text-xs opacity-45 line-through">
                  ¥{separateTotal.toLocaleString()}
                </span>
                <span className="font-mono-num text-xs opacity-65">
                  {audience === "team" ? `买断（¥${bundlePrice.unit}/席）` : "一次买断"}
                </span>
              </div>

              <ul className="space-y-2.5 text-xs opacity-90">
                {[
                  `全部 ${uiProCount + orientalProCount + aiProCount} 个 Pro 组件区块 + 4 套整站模板`,
                  "完整包含 UI 与区块版 + 东方雅集 + AI 代理套件",
                  "含商周至清代五朝代材质变量系统",
                  "标准 shadcn CLI 安装与原生 MCP 服务配置",
                  "后续新增组件、区块与模板长期更新",
                  audience === "team"
                    ? `${activeSeats} 席位团队内部与客户商用授权`
                    : "个人与客户商业项目不限数量",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelect("bundle", bundlePrice.unit, bundlePrice.total)}
              className="lg-btn lg-accent btn-beam relative z-10 mt-7 h-control-lg w-full text-xs"
            >
              <span>
                {proUnlocked
                  ? "已解锁 Pro 全量"
                  : audience === "team"
                  ? `获取 ${activeSeats} 席全量合集 · ¥${bundlePrice.total.toLocaleString()}`
                  : `获取 Pro 全量合集 · ¥${bundlePrice.total.toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>

        {/* SKU 3: Oriental Craft Kit (Differentiated Flagship Pack) */}
        <div className="lacquer-panel rounded-panel p-2 flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-well border border-line-well bg-surface-2 p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fg">东方雅集套件</span>
                <span className="font-mono-num text-[11px] text-accent">差异化专题</span>
              </div>

              <div className="flex items-baseline gap-2 border-b border-line pb-5">
                <span className="font-mono-num text-4xl font-semibold tracking-tight text-fg">
                  ¥{orientalPrice.total.toLocaleString()}
                </span>
                <span className="font-mono-num text-xs text-fg-muted">
                  {audience === "team" ? `买断（¥${orientalPrice.unit}/席）` : "一次买断"}
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-fg-secondary">
                {[
                  `全部 ${orientalTotalCount} 个东方雅集组件（含 ${orientalProCount} 个 Pro 源码）`,
                  "金石拓片、汉简简册、唐镜螺钿与藻井同心罗盘",
                  "点茶涟漪、宋画烟岚首屏、和田玉透光与苏绣丝光",
                  "堆朱大漆、多宝格展柜与五朝代材质 Token 工坊",
                  "含「东方器物品牌官网」整站模板源码",
                  audience === "team"
                    ? `${activeSeats} 席位团队内部与客户商用授权`
                    : "品牌官网、策展与商业项目不限数量",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelect("oriental-kit", orientalPrice.unit, orientalPrice.total)}
              className="ui-btn ui-btn-default mt-7 h-control-lg w-full text-xs"
            >
              <span>
                {selectedSku === "oriental-kit"
                  ? "已选择东方雅集套件"
                  : audience === "team"
                  ? `选择 ${activeSeats} 席东方雅集 · ¥${orientalPrice.total.toLocaleString()}`
                  : `选择东方雅集 · ¥${orientalPrice.total.toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>

        {/* SKU 4: AI Agent Kit (Vertical Standalone Pack) */}
        <div className="lacquer-panel rounded-panel p-2 flex flex-col">
          <div className="flex flex-1 flex-col justify-between rounded-well border border-line-well bg-surface-2 p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fg">AI 代理套件</span>
                <span className="font-mono-num text-[11px] text-fg-muted">专项买断</span>
              </div>

              <div className="flex items-baseline gap-2 border-b border-line pb-5">
                <span className="font-mono-num text-4xl font-semibold tracking-tight text-fg">
                  ¥{aiPrice.total.toLocaleString()}
                </span>
                <span className="font-mono-num text-xs text-fg-muted">
                  {audience === "team" ? `买断（¥${aiPrice.unit}/席）` : "一次买断"}
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-fg-secondary">
                {[
                  `全部 ${aiTotalCount} 个 AI 代理组件（含 ${aiProCount} 个 Pro 源码）`,
                  "推理过程树、模型切换器、产物分屏与 RAG 检索",
                  "语音球、文件 Diff、多代理看板与提示词模板库",
                  "含「AI 代理工作台」整站模板源码",
                  "后续新增 AI 代理组件长期免费更新",
                  audience === "team"
                    ? `${activeSeats} 席位团队内部与客户商用授权`
                    : "个人与商业 AI 产品不限数量",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-fg-muted"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelect("ai-kit", aiPrice.unit, aiPrice.total)}
              className="ui-btn ui-btn-solid mt-7 h-control-lg w-full text-xs"
            >
              <span>
                {selectedSku === "ai-kit"
                  ? "已选择 AI 代理套件"
                  : audience === "team"
                  ? `选择 ${activeSeats} 席 AI 套件 · ¥${aiPrice.total.toLocaleString()}`
                  : `选择 AI 代理套件 · ¥${aiPrice.total.toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Compact MIT Free Baseline Strip (Does not occupy a paid SKU card) */}
      <div className="rounded-[16px] border border-line bg-surface px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-fg">免费版 · ¥0</span>
          <span className="text-fg-secondary">
            {freeComponents} 个基础、动效与代理组件采用 MIT 协议开源，可直接通过 CLI 安装使用。
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSelect("free", 0, 0)}
          className="ui-btn ui-btn-default h-8 px-3.5 text-xs flex-shrink-0 self-start sm:self-auto"
        >
          <span>浏览免费组件</span>
        </button>
      </div>
    </div>
  );
}
