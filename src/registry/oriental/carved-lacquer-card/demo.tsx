"use client";

import { CarvedLacquerCard, type LacquerCraft } from "./component";

export function CarvedLacquerCardDemo({
  lacquer = "cinnabar",
  polish = 0.85,
  compact = false,
}: {
  lacquer?: LacquerCraft;
  polish?: number;
  compact?: boolean;
}) {
  return <CarvedLacquerCard lacquer={lacquer} polish={polish} compact={compact} />;
}
