"use client";

import { useState } from "react";
import { AnimatedBadge, type AnimatedBadgeStatus } from "./component";

const CYCLE: Array<{ status: AnimatedBadgeStatus; label: string; meta?: string }> = [
  { status: "live", label: "ONLINE", meta: "24ms" },
  { status: "ready", label: "就绪", meta: "100%" },
  { status: "warning", label: "延迟升高", meta: "180ms" },
  { status: "paused", label: "已暂停" },
];

export interface AnimatedBadgeDemoProps {
  compact?: boolean;
}

export function AnimatedBadgeDemo({ compact = false }: AnimatedBadgeDemoProps) {
  const [idx, setIdx] = useState(0);
  const current = CYCLE[idx];

  if (compact) {
    return (
      <AnimatedBadge
        status={current.status}
        label={current.label}
        meta={current.meta}
        onClick={() => setIdx((i) => (i + 1) % CYCLE.length)}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <AnimatedBadge
        status={current.status}
        label={current.label}
        meta={current.meta}
        onClick={() => setIdx((i) => (i + 1) % CYCLE.length)}
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        {CYCLE.map((item, i) => (
          <AnimatedBadge
            key={item.status}
            status={item.status}
            label={item.label}
            meta={item.meta}
            onClick={() => setIdx(i)}
            className={i === idx ? "border-accent-border" : "opacity-80"}
          />
        ))}
      </div>
    </div>
  );
}
