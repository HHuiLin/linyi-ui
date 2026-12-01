"use client";

import * as React from "react";
import { ColorPicker, ColorPickerPanel } from "./component";

export interface ColorPickerDemoProps {
  inline?: boolean;
  showAlpha?: boolean;
  compact?: boolean;
}

// verify-registry: allow-hex-start（演示用预设色板与初始色，使用方通过 swatches 与 defaultValue 传入）
const SWATCHES = ["#C23B26", "#B08D4F", "#2C6B5E", "#233B5D", "#6B4E9B", "#1F1C18"];
const INITIAL = "#C23B26";
// verify-registry: allow-hex-end

export function ColorPickerDemo({ inline = true, showAlpha = true, compact = false }: ColorPickerDemoProps) {
  const [color, setColor] = React.useState(INITIAL);
  const [oklch, setOklch] = React.useState("");

  if (!inline || compact) {
    return (
      <div className="flex flex-col items-center gap-2">
        <ColorPicker label="品牌主色" value={color} onValueChange={setColor} showAlpha={showAlpha} swatches={SWATCHES} />
        {!compact && <span className="text-[11px] text-fg-muted">点击色块打开调色面板</span>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <ColorPickerPanel
        aria-label="品牌主色"
        className="rounded-[14px] border border-line bg-surface p-3"
        value={color}
        showAlpha={showAlpha}
        swatches={SWATCHES}
        onValueChange={(hex, detail) => {
          setColor(hex);
          setOklch(detail.oklch);
        }}
      />
      <span className="font-mono-num text-[10px] text-fg-muted">{oklch || "拖动画板或色轨，松手后回调"}</span>
    </div>
  );
}
