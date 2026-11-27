"use client";

import { DynastyPaletteStudio, type DynastyKey } from "./component";

export function DynastyPaletteStudioDemo({
  dynasty = "song",
  compact = false,
}: {
  dynasty?: DynastyKey;
  compact?: boolean;
}) {
  return <DynastyPaletteStudio dynasty={dynasty} compact={compact} />;
}
