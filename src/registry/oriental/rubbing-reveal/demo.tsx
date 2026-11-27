"use client";

import { RubbingReveal, type RubbingMethod } from "./component";

export function RubbingRevealDemo({
  method = "wujin",
  brushSize = 38,
  compact = false,
}: {
  method?: RubbingMethod;
  brushSize?: number;
  compact?: boolean;
}) {
  return <RubbingReveal method={method} brushSize={brushSize} compact={compact} />;
}
