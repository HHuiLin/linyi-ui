"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type LicenseCycle = "personal" | "team";

export interface PricingTierData {
  id: "free" | "pro";
  label: string;
  name: string;
  description: string;
  price: Record<LicenseCycle, string>;
  unit: Record<LicenseCycle, string>;
  features: string[];
  cta: string;
}

export interface DualPricingProps {
  tiers?: [PricingTierData, PricingTierData];
  cycle?: LicenseCycle;
  defaultCycle?: LicenseCycle;
  onCycleChange?: (cycle: LicenseCycle) => void;
  selectedPlan?: "free" | "pro" | null;
  onSelectPlan?: (planId: "free" | "pro", cycle: LicenseCycle) => void;
  cycleLabels?: Record<LicenseCycle, string>;
  showSelectionBadge?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_TIERS: [PricingTierData, PricingTierData] = [
  {
    id: "free",
    label: "Free",
    name: "基础开源版",
    description: "适合个人项目与快速搭建标准后台界面。",
    price: { personal: "¥0", team: "¥0" },
    unit: { personal: "永久免费", team: "永久免费" },
    features: [
      "基础表单与交互原语组件",
      "浅色宣纸与暖曜石双主题变量",
      "标准无障碍键盘焦点与 ARIA 支持",
      "单文件源码直接复制使用",
    ],
    cta: "开始免费使用",
  },
  {
    id: "pro",
    label: "Pro",
    name: "全量合集",
    description: "包含光学玻璃动效、AI 代理套件与复合区块源码。",
    price: { personal: "¥1,199", team: "¥4,195" },
    unit: { personal: "一次性买断", team: "5 席团队买断" },
    features: [
      "解锁全部 Pro 组件与整页区块源码",
      "含 WebGL 光学透镜与物理弹簧动效",
      "AI 对话工作台与流式组件完整源码",
      "终身版本更新与商业项目授权",
    ],
    cta: "获取完整授权",
  },
];

const DEFAULT_CYCLE_LABELS: Record<LicenseCycle, string> = {
  personal: "一次性买断",
  team: "团队授权",
};

export function DualPricing({
  tiers = DEFAULT_TIERS,
  cycle: controlledCycle,
  defaultCycle = "personal",
  onCycleChange,
  selectedPlan: controlledSelected,
  onSelectPlan,
  cycleLabels = DEFAULT_CYCLE_LABELS,
  showSelectionBadge = true,
  compact = false,
  className,
}: DualPricingProps) {
  const uid = React.useId();
  const [internalCycle, setInternalCycle] = React.useState<LicenseCycle>(defaultCycle);
  const [internalSelected, setInternalSelected] = React.useState<"free" | "pro" | null>(null);

  const cycle = controlledCycle ?? internalCycle;
  const selected = controlledSelected !== undefined ? controlledSelected : internalSelected;

  const [freeTier, proTier] = tiers;

  const handleCycleChange = (next: LicenseCycle) => {
    if (controlledCycle === undefined) setInternalCycle(next);
    onCycleChange?.(next);
  };

  const handleSelect = (id: "free" | "pro") => {
    if (controlledSelected === undefined) setInternalSelected(id);
    onSelectPlan?.(id, cycle);
  };

  if (compact) {
    return (
      <div className={cn("grid w-full max-w-[260px] grid-cols-2 gap-2", className)}>
        <div className="flex flex-col justify-between rounded-well border border-line bg-surface p-3">
          <div>
            <div className="text-[10px] font-medium text-fg-muted">{freeTier.label}</div>
            <div className="mt-1 font-mono-num text-base font-semibold text-fg">
              {freeTier.price[cycle]}
            </div>
            <ul className="mt-2 space-y-1">
              {freeTier.features.slice(0, 2).map((f) => (
                <li key={f} className="flex items-center gap-1 truncate text-[10px] text-fg-secondary">
                  <Check className="h-2.5 w-2.5 flex-shrink-0 text-fg-muted" aria-hidden="true" />
                  <span className="truncate">{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => handleSelect("free")}
            className="mt-2.5 h-6 w-full cursor-pointer rounded-pill border border-line bg-well text-[10px] font-medium text-fg transition-colors hover:border-line-strong"
          >
            {selected === "free" ? "已选择" : "使用 Free"}
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-well bg-inverse p-3 text-fg-inverse">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium opacity-85">
              <span>{proTier.label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
            <div className="mt-1 font-mono-num text-base font-semibold">
              {proTier.price[cycle]}
            </div>
            <ul className="mt-2 space-y-1">
              {proTier.features.slice(0, 2).map((f) => (
                <li key={f} className="flex items-center gap-1 truncate text-[10px] opacity-80">
                  <Check className="h-2.5 w-2.5 flex-shrink-0 text-accent" aria-hidden="true" />
                  <span className="truncate">{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => handleSelect("pro")}
            className="lg-btn lg-accent btn-beam mt-2.5 h-6 w-full text-[10px]"
          >
            <span>{selected === "pro" ? "已选择" : "选择 Pro"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("@container w-full max-w-2xl space-y-5", className)}>
      {/* Cycle Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-pill border border-line bg-well p-1"
          role="tablist"
          aria-label="授权方式"
        >
          {(
            [
              { id: "personal", label: cycleLabels.personal },
              { id: "team", label: cycleLabels.team },
            ] as const
          ).map((item) => {
            const active = cycle === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCycleChange(item.id)}
                className={cn(
                  "relative cursor-pointer rounded-pill px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active ? "text-fg" : "text-fg-muted hover:text-fg-secondary"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`dual-pricing-cycle-pill-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {showSelectionBadge && selected && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-pill border border-success-border bg-success-soft px-3 py-1 text-xs text-success"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              已选择 {selected === "pro" ? proTier.name : freeTier.name}（
              {cycleLabels[cycle]}）
            </span>
          </div>
        )}
      </div>

      {/* Symmetrical Cards */}
      <div className="grid grid-cols-1 gap-4 @[520px]:grid-cols-2">
        {/* Free Surface Card */}
        <div
          className={cn(
            "flex flex-col justify-between rounded-panel border bg-surface p-6 transition-colors shadow-panel",
            selected === "free" ? "border-line-strong" : "border-line"
          )}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs font-medium text-fg-muted">
                {freeTier.label}
              </span>
              <span className="rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 text-[11px] text-fg-secondary">
                开源免费
              </span>
            </div>

            <h3 className="mt-3 text-base font-semibold text-fg">{freeTier.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-fg-secondary">
              {freeTier.description}
            </p>

            <div className="mt-5 flex items-baseline gap-2 border-b border-line pb-5">
              <span className="font-mono-num text-3xl font-semibold tracking-tight text-fg">
                {freeTier.price[cycle]}
              </span>
              <span className="text-xs text-fg-muted">{freeTier.unit[cycle]}</span>
            </div>

            <ul className="mt-5 space-y-2.5">
              {freeTier.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-xs text-fg-secondary">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-well text-fg">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => handleSelect("free")}
            className="mt-6 inline-flex h-control-md w-full cursor-pointer items-center justify-center gap-1.5 rounded-pill border border-line-strong bg-surface-2 px-4 text-xs font-medium text-fg transition-colors hover:bg-well"
          >
            <span>{selected === "free" ? "当前已选方案" : freeTier.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Pro Inverse Warm-Obsidian Card */}
        <div
          className={cn(
            "flex flex-col justify-between rounded-panel border bg-inverse p-6 text-fg-inverse shadow-popover transition-colors",
            selected === "pro" ? "border-accent" : "border-line-strong"
          )}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono-num text-xs font-medium">
                <span>{proTier.label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              <span className="rounded-pill border border-accent-border bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
                推荐方案
              </span>
            </div>

            <h3 className="mt-3 text-base font-semibold">{proTier.name}</h3>
            <p className="mt-1 text-xs leading-relaxed opacity-75">{proTier.description}</p>

            <div className="mt-5 flex items-baseline gap-2 border-b border-current/15 pb-5">
              <span className="font-mono-num text-3xl font-semibold tracking-tight">
                {proTier.price[cycle]}
              </span>
              <span className="text-xs opacity-65">{proTier.unit[cycle]}</span>
            </div>

            <ul className="mt-5 space-y-2.5">
              {proTier.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-xs opacity-90">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => handleSelect("pro")}
            className="lg-btn lg-accent btn-beam mt-6 h-control-md w-full px-4 text-xs"
          >
            <span>{selected === "pro" ? "已选专业完整版" : proTier.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
