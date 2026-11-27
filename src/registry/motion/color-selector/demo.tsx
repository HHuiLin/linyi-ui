"use client";

import { useState } from "react";
import { ColorSelector, hexToRgb, type ColorSwatch } from "./component";

const SWATCHES: ColorSwatch[] = [
  { hex: "#C23B26", name: "朱砂印泥" },
  { hex: "#2C6B5E", name: "松石黛绿" },
  { hex: "#233B5D", name: "霁蓝官窑" },
  { hex: "#B08D4F", name: "错金赤铜" },
  { hex: "#1F1C18", name: "端砚松墨" },
];

export interface ColorSelectorDemoProps {
  compact?: boolean;
}

export function ColorSelectorDemo({ compact = false }: ColorSelectorDemoProps) {
  const [selected, setSelected] = useState(SWATCHES[0].hex);
  const current = SWATCHES.find((s) => s.hex === selected) ?? SWATCHES[0];

  if (compact) {
    return (
      <ColorSelector
        swatches={SWATCHES}
        value={selected}
        onChange={(hex) => setSelected(hex)}
        size="sm"
        showTokens
      />
    );
  }

  return (
    <div className="w-full max-w-xs rounded-well border border-line bg-surface p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-7 w-7 rounded-control border border-black/10 dark:border-white/15 transition-colors"
            style={{ backgroundColor: current.hex }}
          />
          <div>
            <div className="text-xs font-semibold text-fg">{current.name}</div>
            <div className="font-mono-num text-[10px] text-fg-muted">
              {hexToRgb(current.hex)}
            </div>
          </div>
        </div>
        <span className="font-mono-num text-[11px] text-fg-secondary">
          {current.hex}
        </span>
      </div>

      <ColorSelector
        swatches={SWATCHES}
        value={selected}
        onChange={(hex) => setSelected(hex)}
        showTokens
        copyable
        className="w-full"
      />
    </div>
  );
}
