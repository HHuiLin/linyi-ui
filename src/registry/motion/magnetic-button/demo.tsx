"use client";

import { ArrowUpRight, Github } from "lucide-react";
import { MagneticButton } from "./component";

export interface MagneticButtonDemoProps {
  strength?: number;
  max?: number;
  compact?: boolean;
}

export function MagneticButtonDemo({ strength = 0.35, max = 8, compact = false }: MagneticButtonDemoProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        <MagneticButton strength={strength} max={max}>
          <button type="button" className="ui-btn ui-btn-solid h-control-lg rounded-pill px-5 text-xs">
            开始使用
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </MagneticButton>
        <MagneticButton strength={strength * 1.4} max={max}>
          <button type="button" aria-label="查看源码仓库" className="ui-btn ui-btn-default size-10 rounded-pill">
            <Github className="size-4" aria-hidden="true" />
          </button>
        </MagneticButton>
      </div>
      {!compact && <p className="text-[11px] text-fg-muted">鼠标靠近按钮试试；触屏上不会偏移。</p>}
    </div>
  );
}
