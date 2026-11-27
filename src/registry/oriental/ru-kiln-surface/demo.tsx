"use client";

import { RuKilnSurface, type SongKilnPreset } from "./component";

export function RuKilnSurfaceDemo({
  kiln = "ru",
  sheen = 0.7,
  mineral = 0.18,
  compact = false,
}: {
  kiln?: SongKilnPreset;
  sheen?: number;
  mineral?: number;
  compact?: boolean;
}) {
  return <RuKilnSurface kiln={kiln} sheen={sheen} mineral={mineral} compact={compact} />;
}
