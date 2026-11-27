"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY, SPRING_SMOOTH } from "@/lib/motion";

export type ProjectPresetId = "landing" | "saas" | "ai-app";

interface ProjectPreset {
  id: ProjectPresetId;
  label: string;
  hours: number;
  hourlyRate: number;
}

const PRESETS: readonly ProjectPreset[] = [
  { id: "landing", label: "官网", hours: 48, hourlyRate: 300 },
  { id: "saas", label: "后台", hours: 96, hourlyRate: 350 },
  { id: "ai-app", label: "AI 应用", hours: 120, hourlyRate: 400 },
];

export interface RoiCalculatorProps {
  proPrice?: number;
  onAction?: () => void;
  compact?: boolean;
  className?: string;
}

export function RoiCalculator({
  proPrice = 699,
  onAction,
  compact = false,
  className,
}: RoiCalculatorProps) {
  const uid = React.useId();
  const [preset, setPreset] = React.useState<ProjectPresetId>("saas");
  const [hours, setHours] = React.useState<number>(96);
  const [hourlyRate, setHourlyRate] = React.useState<number>(350);

  const applyPreset = (id: ProjectPresetId) => {
    const found = PRESETS.find((p) => p.id === id);
    setPreset(id);
    if (found) {
      setHours(found.hours);
      setHourlyRate(found.hourlyRate);
    }
  };

  const scratchCost = hours * hourlyRate;
  const genericCost = Math.round(scratchCost * 0.48);
  const diffScratch = Math.max(0, scratchCost - proPrice);
  const diffGeneric = Math.max(0, genericCost - proPrice);
  const savedDays = Math.max(1, Math.round((hours * 0.65) / 8));
  const maxCost = Math.max(scratchCost, 1);

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] space-y-2.5 rounded-well border border-line bg-surface p-3", className)}>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg">工时估算</span>
          <span className="font-mono-num text-accent">¥{diffScratch.toLocaleString()}</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-well overflow-hidden">
            <div className="h-full w-full rounded-full bg-fg/25" />
          </div>
          <div className="h-2 w-full rounded-full bg-well overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-fg/45" />
          </div>
          <div className="h-2 w-full rounded-full bg-well overflow-hidden">
            <div className="h-full w-[6%] min-w-[10px] rounded-full bg-accent" />
          </div>
        </div>
        <div className="flex items-center justify-between font-mono-num text-[10px] text-fg-muted">
          <span>自研 ¥{scratchCost.toLocaleString()}</span>
          <span className="text-fg font-medium">Pro ¥{proPrice}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("specimen-panel p-4 sm:p-6", className)}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Controls & Bars */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-tight text-fg">工时估算</h3>

              <div
                role="tablist"
                aria-label="项目预设"
                className="inline-flex items-center rounded-pill border border-line bg-well p-1"
              >
                {PRESETS.map((item) => {
                  const active = preset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => applyPreset(item.id)}
                      className={cn(
                        "relative rounded-pill px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors",
                        active ? "text-fg" : "text-fg-secondary hover:text-fg"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={`roi-preset-pill-${uid}`}
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-well border border-line-well bg-surface-2 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="roi-hours" className="text-fg-secondary">
                    界面开发工时
                  </label>
                  <span className="font-mono-num font-semibold text-fg">{hours} 小时</span>
                </div>
                <input
                  id="roi-hours"
                  type="range"
                  min={16}
                  max={240}
                  step={8}
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="spec-slider w-full"
                />
              </div>

              <div className="rounded-well border border-line-well bg-surface-2 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="roi-rate" className="text-fg-secondary">
                    小时费率
                  </label>
                  <span className="font-mono-num font-semibold text-fg">¥{hourlyRate}/小时</span>
                </div>
                <input
                  id="roi-rate"
                  type="range"
                  min={150}
                  max={800}
                  step={50}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="spec-slider w-full"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              {
                label: "从零设计与实现",
                value: scratchCost,
                pct: 100,
                barClass: "bg-fg/25",
              },
              {
                label: "通用开源库二次改造",
                value: genericCost,
                pct: Math.round((genericCost / maxCost) * 100),
                barClass: "bg-fg/45",
              },
              {
                label: "Linyi Pro 买断",
                value: proPrice,
                pct: Math.max(2.5, Math.round((proPrice / maxCost) * 100)),
                barClass: "bg-accent",
                highlight: true,
              },
            ].map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className={row.highlight ? "font-medium text-fg" : "text-fg-secondary"}>
                    {row.label}
                  </span>
                  <span
                    className={cn(
                      "font-mono-num",
                      row.highlight ? "font-semibold text-accent" : "text-fg"
                    )}
                  >
                    ¥{row.value.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-well overflow-hidden p-[1px]">
                  <motion.div
                    animate={{ width: `${row.pct}%` }}
                    transition={SPRING_SMOOTH}
                    className={cn("h-full rounded-full", row.barClass)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Numeric Summary */}
        <div
          data-theme="obsidian"
          className="lg:col-span-5 rounded-well p-5 sm:p-6 flex flex-col justify-between gap-6"
          style={{
            background: "#141412",
            color: "#F3F1EC",
            border: "1px solid rgba(255, 252, 245, 0.12)",
          }}
        >
          <div className="space-y-5">
            <div>
              <div className="text-xs opacity-65">与从零实现差额</div>
              <div
                className="mt-1 font-mono-num text-4xl font-semibold tracking-tight"
                style={{ color: "#DA523B" }}
              >
                ¥{diffScratch.toLocaleString()}
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-3 pt-4"
              style={{ borderTop: "1px solid rgba(255,252,245,0.10)" }}
            >
              <div>
                <div className="font-mono-num text-lg font-semibold">
                  ¥{diffGeneric.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[11px] opacity-65">与二次改造差额</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-semibold">{savedDays} 工作日</div>
                <div className="mt-0.5 text-[11px] opacity-65">对应工期参考</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onAction}
            className="lg-btn lg-accent btn-beam h-control-lg w-full text-xs"
          >
            <span>获取 Pro · ¥{proPrice}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
