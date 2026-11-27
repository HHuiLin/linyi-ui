"use client";

import { CinnabarSeal, type SealCarving, type SealPigment } from "./component";

export function CinnabarSealDemo({
  carving = "yin",
  pigment = "cinnabar",
  compact = false,
}: {
  carving?: SealCarving;
  pigment?: SealPigment;
  compact?: boolean;
}) {
  return <CinnabarSeal carving={carving} pigment={pigment} compact={compact} />;
}
