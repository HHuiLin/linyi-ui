"use client";

import { LatticeAperture, type ApertureShape } from "./component";

export function LatticeApertureDemo({
  aperture = "moon",
  depth = 14,
  compact = false,
}: {
  aperture?: ApertureShape;
  depth?: number;
  compact?: boolean;
}) {
  return <LatticeAperture aperture={aperture} depth={depth} compact={compact} />;
}
