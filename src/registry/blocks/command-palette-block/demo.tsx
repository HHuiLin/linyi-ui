"use client";

import { CommandPalette } from "./component";

export interface CommandPaletteBlockDemoProps {
  compact?: boolean;
}

export function CommandPaletteBlockDemo({ compact = false }: CommandPaletteBlockDemoProps) {
  return <CommandPalette compact={compact} />;
}
