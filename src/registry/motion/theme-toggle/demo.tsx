"use client";

import { useState } from "react";
import { ThemeToggle, type ThemeToggleValue } from "./component";

const MODE_META: Record<
  ThemeToggleValue,
  { title: string; token: string; swatch: string }
> = {
  paper: { title: "东方素宣", token: "#EFECE4", swatch: "#EFECE4" },
  obsidian: { title: "端砚黑漆", token: "#12110F", swatch: "#12110F" },
  system: {
    title: "跟随系统",
    token: "prefers-color-scheme",
    swatch: "linear-gradient(135deg, #EFECE4 50%, #12110F 50%)",
  },
};

export interface ThemeToggleDemoProps {
  compact?: boolean;
}

export function ThemeToggleDemo({ compact = false }: ThemeToggleDemoProps) {
  const [mode, setMode] = useState<ThemeToggleValue>("paper");
  const info = MODE_META[mode];

  if (compact) {
    return (
      <ThemeToggle value={mode} onChange={setMode} size="md" />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ThemeToggle value={mode} onChange={setMode} showLabels />
        <ThemeToggle value={mode} onChange={setMode} size="sm" />
      </div>

      <div className="flex items-center gap-2.5 rounded-well border border-line bg-surface px-3.5 py-2 text-xs">
        <span
          className="h-4 w-4 rounded-pill border border-line-strong"
          style={{ background: info.swatch }}
        />
        <span className="font-medium text-fg">{info.title}</span>
        <span className="font-mono-num text-[11px] text-fg-muted">
          {info.token}
        </span>
      </div>
    </div>
  );
}
