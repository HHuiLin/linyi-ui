"use client";

import { useState } from "react";
import { Breadcrumb, type BreadcrumbItem } from "./component";

const COMPACT_PATH = ["Linyi UI", "组件", "液态玻璃"];
const FULL_PATH = ["工作区", "设计系统", "光学组件", "微倾斜卡片"];

export interface BreadcrumbDemoProps {
  compact?: boolean;
}

export function BreadcrumbDemo({ compact = false }: BreadcrumbDemoProps) {
  const [compactDepth, setCompactDepth] = useState(COMPACT_PATH.length);
  const [fullDepth, setFullDepth] = useState(FULL_PATH.length);
  const [slashSep, setSlashSep] = useState(false);

  if (compact) {
    const items: BreadcrumbItem[] = COMPACT_PATH.slice(0, compactDepth).map((label, idx) => ({
      label,
      onClick: () => setCompactDepth(idx + 1),
    }));

    return (
      <div className="flex flex-col items-center gap-2">
        <Breadcrumb items={items} />
        {compactDepth < COMPACT_PATH.length && (
          <button
            type="button"
            onClick={() => setCompactDepth(COMPACT_PATH.length)}
            className="font-mono-num text-[10px] text-accent hover:underline cursor-pointer"
          >
            恢复完整路径
          </button>
        )}
      </div>
    );
  }

  const fullItems: BreadcrumbItem[] = FULL_PATH.slice(0, fullDepth).map((label, idx) => ({
    label,
    onClick: () => setFullDepth(idx + 1),
  }));

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="rounded-well border border-line bg-surface px-3.5 py-2.5">
        <Breadcrumb
          items={fullItems}
          separator={
            slashSep ? (
              <span className="font-mono-num text-[11px] text-fg-muted/60">/</span>
            ) : undefined
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {FULL_PATH.map((label, idx) => {
            const active = fullDepth === idx + 1;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setFullDepth(idx + 1)}
                className={
                  active
                    ? "rounded-pill border border-accent-border bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent cursor-pointer"
                    : "rounded-pill border border-line bg-surface px-2.5 py-1 text-[11px] text-fg-secondary hover:border-line-strong hover:text-fg cursor-pointer"
                }
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSlashSep((s) => !s)}
          className="ui-btn ui-btn-default px-3 py-1 text-[11px]"
        >
          <span>分隔符：{slashSep ? "/" : ">"}</span>
        </button>
      </div>
    </div>
  );
}
