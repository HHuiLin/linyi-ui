"use client";

import * as React from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ModelOption {
  id: string;
  name: string;
  context: string;
  speed: string;
  cost: string;
}

export interface ModelSelectorProps {
  models?: ModelOption[];
  value?: string;
  defaultModel?: string;
  onValueChange?: (modelId: string) => void;
  temperature?: number;
  defaultTemperature?: number;
  onTemperatureChange?: (temperature: number) => void;
  maxTokens?: number;
  defaultMaxTokens?: number;
  onMaxTokensChange?: (maxTokens: number) => void;
  compact?: boolean;
  className?: string;
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: "gemini-pro", name: "Gemini 2.5 Pro", context: "2M", speed: "均衡", cost: "高" },
  { id: "claude-sonnet", name: "Claude Sonnet", context: "200K", speed: "较快", cost: "中" },
  { id: "gemini-flash", name: "Gemini Flash", context: "1M", speed: "极快", cost: "低" },
];

export function ModelSelector({
  models = DEFAULT_MODELS,
  value: controlledValue,
  defaultModel = "gemini-pro",
  onValueChange,
  temperature: controlledTemp,
  defaultTemperature = 0.4,
  onTemperatureChange,
  maxTokens: controlledMaxTokens,
  defaultMaxTokens = 4096,
  onMaxTokensChange,
  compact = false,
  className,
}: ModelSelectorProps) {
  const uid = React.useId();
  const [internalSelected, setInternalSelected] = React.useState(defaultModel);
  const [internalTemp, setInternalTemp] = React.useState(defaultTemperature);
  const [internalMaxTokens, setInternalMaxTokens] = React.useState(defaultMaxTokens);

  const selected = controlledValue ?? internalSelected;
  const temp = controlledTemp ?? internalTemp;
  const maxTokens = controlledMaxTokens ?? internalMaxTokens;

  const active = models.find((m) => m.id === selected) ?? models[0];

  const handleSelect = (id: string) => {
    if (controlledValue === undefined) setInternalSelected(id);
    onValueChange?.(id);
  };

  const handleTempChange = (next: number) => {
    if (controlledTemp === undefined) setInternalTemp(next);
    onTemperatureChange?.(next);
  };

  const handleMaxTokensChange = (next: number) => {
    if (controlledMaxTokens === undefined) setInternalMaxTokens(next);
    onMaxTokensChange?.(next);
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg truncate">{active.name}</span>
          <span className="font-mono-num text-accent">{active.context}</span>
        </div>
        <div className="flex items-center justify-between font-mono-num text-[10px] text-fg-muted">
          <span>temp {temp.toFixed(1)}</span>
          <span>max {maxTokens}</span>
        </div>
      </div>
    );
  }

  const tempId = `${uid}-temp`;
  const tokensId = `${uid}-tokens`;

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-panel border border-line bg-surface p-4 space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-line">
        <span className="text-xs font-semibold text-fg">模型与推理参数</span>
        <span className="inline-flex items-center gap-1 font-mono-num text-[11px] text-fg-muted">
          <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          <span>{active.context}</span>
        </span>
      </div>

      <div className="space-y-1.5" role="radiogroup" aria-label="选择模型">
        {models.map((m) => {
          const isSelected = m.id === selected;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(m.id)}
              className={cn(
                "w-full rounded-[12px] border px-3 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors",
                isSelected
                  ? "border-accent-border bg-accent-soft/50"
                  : "border-line bg-surface-2 hover:border-line-strong"
              )}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={cn(
                    "h-4 w-4 rounded-full border flex items-center justify-center flex-shrink-0",
                    isSelected ? "border-accent bg-accent text-accent-fg" : "border-line-strong"
                  )}
                >
                  {isSelected && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                </span>
                <span className="text-xs font-medium text-fg truncate">{m.name}</span>
              </div>
              <div className="flex items-center gap-2 font-mono-num text-[10px] text-fg-secondary flex-shrink-0">
                <span>{m.context}</span>
                <span>·</span>
                <span>{m.speed}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor={tempId} className="text-fg-secondary">
              温度
            </label>
            <span className="font-mono-num text-fg">{temp.toFixed(1)}</span>
          </div>
          <input
            id={tempId}
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={temp}
            onChange={(e) => handleTempChange(parseFloat(e.target.value))}
            className="spec-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor={tokensId} className="text-fg-secondary">
              输出上限
            </label>
            <span className="font-mono-num text-fg">{maxTokens}</span>
          </div>
          <input
            id={tokensId}
            type="range"
            min={1024}
            max={16384}
            step={1024}
            value={maxTokens}
            onChange={(e) => handleMaxTokensChange(Number(e.target.value))}
            className="spec-slider w-full"
          />
        </div>
      </div>
    </div>
  );
}
