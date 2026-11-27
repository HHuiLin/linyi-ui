"use client";

import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from "./component";

const FRAMEWORKS = [
  { value: "nextjs", label: "Next.js 15 (App Router)" },
  { value: "vite", label: "Vite + React 19" },
  { value: "remix", label: "React Router v7" },
  { value: "astro", label: "Astro Islands" },
];

export interface SelectDemoProps {
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  compact?: boolean;
}

export function SelectDemo({ size = "md", disabled = false, compact = false }: SelectDemoProps) {
  const [value, setValue] = React.useState<string>("nextjs");

  const activeLabel = FRAMEWORKS.find((f) => f.value === value)?.label ?? "选择框架";

  if (compact) {
    return (
      <div className="w-full max-w-[210px]">
        <Select value={value} onValueChange={(v) => v && setValue(String(v))} disabled={disabled}>
          <SelectTrigger id="linyi-select-demo-compact" size="sm" aria-label="选择目标框架">
            <SelectValue>{activeLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {FRAMEWORKS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[280px] space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-fg">目标运行框架</span>
        <span className="font-mono-num text-[11px] text-fg-muted">{value}</span>
      </div>
      <Select value={value} onValueChange={(v) => v && setValue(String(v))} disabled={disabled}>
        <SelectTrigger id="linyi-select-demo" size={size} aria-label="目标运行框架">
          <SelectValue>{activeLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>全栈与 SSR</SelectLabel>
            <SelectItem value="nextjs">Next.js 15 (App Router)</SelectItem>
            <SelectItem value="remix">React Router v7</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>静态与客户端</SelectLabel>
            <SelectItem value="vite">Vite + React 19</SelectItem>
            <SelectItem value="astro">Astro Islands</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
