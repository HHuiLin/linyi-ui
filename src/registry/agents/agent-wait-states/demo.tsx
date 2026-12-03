"use client";

import * as React from "react";
import { AgentWaitStates, type AgentWaitPhase, type AgentWaitTransition } from "./component";

const SEQUENCE: { phase: Exclude<AgentWaitPhase, "idle">; ms: number }[] = [
  { phase: "thinking", ms: 2600 },
  { phase: "searching", ms: 3200 },
  { phase: "calling", ms: 3000 },
  { phase: "writing", ms: 3400 },
];

const PHASE_LABELS: Record<Exclude<AgentWaitPhase, "idle">, string> = {
  thinking: "思考",
  searching: "检索",
  calling: "调用工具",
  writing: "写作",
};

export interface AgentWaitStatesDemoProps {
  phase?: "auto" | Exclude<AgentWaitPhase, "idle">;
  transition?: AgentWaitTransition;
  compact?: boolean;
}

export function AgentWaitStatesDemo({ phase = "auto", transition = "swap", compact = false }: AgentWaitStatesDemoProps) {
  const [step, setStep] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const current = phase === "auto" ? SEQUENCE[step].phase : phase;

  React.useEffect(() => {
    if (phase !== "auto") return;
    const timer = window.setTimeout(() => setStep((s) => (s + 1) % SEQUENCE.length), SEQUENCE[step].ms);
    return () => window.clearTimeout(timer);
  }, [phase, step]);

  React.useEffect(() => {
    setCount(0);
    if (current !== "searching" && current !== "writing") return;
    const timer = window.setInterval(
      () => setCount((c) => c + (current === "searching" ? 1 : 7)),
      current === "searching" ? 700 : 260
    );
    return () => window.clearInterval(timer);
  }, [current]);

  const phrases =
    current === "thinking" && !compact ? ["正在思考", "正在理解问题", "正在梳理思路"] : undefined;

  return (
    <div className={compact ? "flex w-full justify-center" : "flex w-full max-w-md flex-col gap-4"}>
      {compact ? null : (
        <div className="flex gap-1.5" aria-hidden="true">
          {SEQUENCE.map((item) => (
            <span
              key={item.phase}
              className={
                item.phase === current
                  ? "rounded-pill bg-accent-soft px-2 py-0.5 text-xs text-accent"
                  : "rounded-pill bg-well px-2 py-0.5 text-xs text-fg-muted"
              }
            >
              {PHASE_LABELS[item.phase]}
            </span>
          ))}
        </div>
      )}
      <div className="rounded-panel border border-line bg-surface px-4 py-3">
        <AgentWaitStates
          phase={current}
          phrases={phrases}
          interval={1400}
          transition={transition}
          detail={current === "calling" ? "search_docs" : undefined}
          count={current === "searching" || current === "writing" ? count : undefined}
          size={compact ? "sm" : "md"}
        />
      </div>
    </div>
  );
}
