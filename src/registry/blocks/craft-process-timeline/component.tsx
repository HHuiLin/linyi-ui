"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface CraftSpec {
  label: string;
  value: string;
}

export interface CraftStep {
  id: string;
  title: string;
  summary: string;
  /** 肌理色板编号，未知时使用表面色 */
  tone?: string;
  specs?: CraftSpec[];
}

export interface CraftProcessTimelineProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  steps?: CraftStep[];
  /** 受控：当前工序编号 */
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
}

const TONE_BG: Record<string, string> = {
  select: "linear-gradient(145deg, var(--oriental-craft-select-1, #E6D3BC), var(--oriental-craft-select-2, #CDB496))",
  throw: "linear-gradient(145deg, var(--oriental-craft-throw-1, #D8C2A4), var(--oriental-craft-throw-2, #A98462))",
  trim: "linear-gradient(145deg, var(--oriental-craft-trim-1, #E7D7C8), var(--oriental-craft-trim-2, #B89A82))",
  glaze: "linear-gradient(145deg, var(--oriental-craft-glaze-1, #D5E2DC), var(--oriental-craft-glaze-2, #7FA396))",
  fire: "linear-gradient(145deg, var(--oriental-craft-fire-1, #E4C2A8), var(--oriental-craft-fire-2, #A85A3C))",
  open: "linear-gradient(145deg, var(--oriental-craft-open-1, #EFE6D6), var(--oriental-craft-open-2, #C4B49A))",
};

/**
 * 工艺工序长卷：左侧工序目录，右侧肌理与等宽规格。可点选，也可上一步、下一步。
 */
export function CraftProcessTimeline({
  steps = [],
  activeId: activeProp,
  defaultActiveId,
  onActiveChange,
  className,
  ...props
}: CraftProcessTimelineProps) {
  const [inner, setInner] = React.useState(defaultActiveId ?? steps[0]?.id ?? "");
  const activeId = activeProp ?? inner;
  const index = Math.max(0, steps.findIndex((step) => step.id === activeId));
  const current = steps[index];
  const panelId = React.useId();
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const select = (id: string) => {
    if (activeProp === undefined) setInner(id);
    onActiveChange?.(id);
  };

  const go = (next: number) => {
    const step = steps[next];
    if (!step) return;
    select(step.id);
    tabRefs.current.get(step.id)?.focus();
  };

  return (
    <section className={cn("@container min-w-0 space-y-4", className)} {...props}>
      <div className="h-1 overflow-hidden rounded-full bg-well" aria-hidden="true">
        <div
          className="h-full w-full origin-left bg-accent"
          style={{ transform: `scaleX(${steps.length === 0 ? 0 : (index + 1) / steps.length})` }}
        />
      </div>
      {steps.length === 0 ? (
        <p className="py-8 text-center text-sm text-fg-muted">还没有工序</p>
      ) : (
        <div className="grid min-w-0 gap-4 @[800px]:grid-cols-[14rem_minmax(0,1fr)]">
          <div
            role="tablist"
            aria-label="工序"
            className="flex min-w-0 gap-2 overflow-x-auto @[800px]:flex-col"
            onKeyDown={(event) => {
              const dir = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
              if (!dir) return;
              event.preventDefault();
              go(Math.min(steps.length - 1, Math.max(0, index + dir)));
            }}
          >
            {steps.map((step, stepIndex) => {
              const selected = step.id === current?.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  id={`${panelId}-${step.id}`}
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(step.id)}
                  ref={(el) => {
                    if (el) tabRefs.current.set(step.id, el);
                    else tabRefs.current.delete(step.id);
                  }}
                  className={cn(
                    "h-10 shrink-0 rounded-well border px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent @[800px]:w-full",
                    selected ? "border-accent bg-surface text-fg" : "border-line text-fg-secondary"
                  )}
                >
                  <span className="font-mono-num mr-2 text-[11px] text-fg-muted">{String(stepIndex + 1).padStart(2, "0")}</span>
                  {step.title}
                </button>
              );
            })}
          </div>
          {current && (
            <div role="tabpanel" id={panelId} aria-labelledby={`${panelId}-${current.id}`} className="min-w-0 space-y-3">
              <div
                className="h-36 rounded-panel border border-line"
                style={{ background: TONE_BG[current.tone ?? ""] ?? "var(--bg-well)" }}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-base font-medium text-fg">{current.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{current.summary}</p>
              </div>
              {(current.specs ?? []).length > 0 && (
                <dl className="grid grid-cols-2 gap-3 rounded-panel border border-line bg-surface p-3 font-mono-num text-xs sm:grid-cols-3">
                  {current.specs?.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-fg-muted">{spec.label}</dt>
                      <dd className="mt-0.5 text-fg">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="flex gap-2">
                <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" disabled={index === 0} onClick={() => go(index - 1)}>
                  上一道
                </button>
                <button
                  type="button"
                  className="ui-btn ui-btn-default h-8 px-3 text-xs"
                  disabled={index >= steps.length - 1}
                  onClick={() => go(index + 1)}
                >
                  下一道
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
