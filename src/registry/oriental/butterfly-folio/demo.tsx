"use client";

import { ButterflyFolio, type FolioPaperTone } from "./component";

export function ButterflyFolioDemo({
  paperTone = "xuan",
  compact = false,
}: {
  paperTone?: FolioPaperTone;
  compact?: boolean;
}) {
  return <ButterflyFolio paperTone={paperTone} compact={compact} />;
}
