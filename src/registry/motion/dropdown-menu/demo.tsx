"use client";

import { useState } from "react";
import { MotionDropdownMenu, type MotionDropdownOption } from "./component";

const COMPACT_OPTIONS: MotionDropdownOption[] = [
  { value: "copy-code", label: "复制源码", shortcut: "⌘C", group: "primary" },
  { value: "copy-prompt", label: "复制 Prompt", shortcut: "⌘P", group: "primary" },
  { value: "export-token", label: "导出 Token", shortcut: "⌘E", group: "primary" },
];

const FULL_OPTIONS: MotionDropdownOption[] = [
  { value: "copy-code", label: "复制源码", shortcut: "⌘C", group: "primary" },
  { value: "copy-prompt", label: "复制 Prompt", shortcut: "⌘P", group: "primary" },
  { value: "export-token", label: "导出 Token", shortcut: "⌘E", group: "primary" },
  { value: "reset", label: "重置参数", shortcut: "⌘R", group: "danger", danger: true },
];

export interface DropdownMenuDemoProps {
  compact?: boolean;
}

export function DropdownMenuDemo({ compact = false }: DropdownMenuDemoProps) {
  const [selected, setSelected] = useState("copy-code");

  if (compact) {
    return (
      <div className="flex items-center justify-center py-1">
        <MotionDropdownMenu
          options={COMPACT_OPTIONS}
          value={selected}
          onSelect={setSelected}
          defaultOpen
          inline
          className="w-48"
        />
      </div>
    );
  }

  const currentLabel =
    FULL_OPTIONS.find((item) => item.value === selected)?.label ?? selected;

  return (
    <div className="flex flex-col items-center gap-4 min-h-[240px] pt-4">
      <MotionDropdownMenu
        options={FULL_OPTIONS}
        value={selected}
        onSelect={setSelected}
        defaultOpen
        className="w-56"
      />
      <span className="font-mono-num text-[11px] text-fg-muted mt-auto">
        当前操作：{currentLabel} · 支持上下键与 Esc
      </span>
    </div>
  );
}

export const MotionDropdownMenuDemo = DropdownMenuDemo;
