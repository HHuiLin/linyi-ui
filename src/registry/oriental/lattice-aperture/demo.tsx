"use client";

import { LatticeAperture, type ApertureShape } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function LatticeApertureDemo({
  aperture: apertureProp = "moon",
  depth = 14,
  compact = false,
  onApertureChange,
}: {
  aperture?: ApertureShape;
  depth?: number;
  compact?: boolean;
  onApertureChange?: (aperture: ApertureShape) => void;
}) {
  const [aperture, setAperture] = useSyncedState(apertureProp);
  return (
    <LatticeAperture
      aperture={aperture}
      depth={depth}
      compact={compact}
      onApertureChange={(next) => {
        setAperture(next);
        onApertureChange?.(next);
      }}
    />
  );
}
