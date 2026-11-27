"use client";

import * as React from "react";
import { BrushReveal } from "./component";

export function BrushRevealDemo({ duration = 1.2, compact = false }: { duration?: number; compact?: boolean }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <BrushReveal duration={duration} replayOnClick title="点击重放">
        <div className={`font-kai text-ink-1 ${compact ? "text-2xl" : "text-4xl"}`}>行到水穷处</div>
      </BrushReveal>
      <BrushReveal duration={duration} delay={0.22} replayOnClick title="点击重放">
        <div className={`font-kai text-ink-3 ${compact ? "text-base" : "text-xl"}`}>坐看云起时</div>
      </BrushReveal>
    </div>
  );
}
