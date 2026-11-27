"use client";

import { Collapsible } from "./component";

export interface CollapsibleDemoProps {
  compact?: boolean;
}

export function CollapsibleDemo({ compact = false }: CollapsibleDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[236px]">
        <Collapsible title="展开参数详情" badge="3 项">
          <div className="font-mono-num text-[11px] space-y-1">
            <div>圆角：20 / 12 px</div>
            <div>描边：1px 10%</div>
            <div>强调：#C23B26</div>
          </div>
        </Collapsible>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-2.5">
      <Collapsible title="几何与表面规范" badge="3 项" defaultOpen>
        <div className="grid grid-cols-3 gap-2 font-mono-num text-[11px]">
          <div className="rounded-control bg-well px-2.5 py-2 border border-line">
            <div className="text-[10px] text-fg-muted">外圆角</div>
            <div className="text-fg font-medium mt-0.5">20px</div>
          </div>
          <div className="rounded-control bg-well px-2.5 py-2 border border-line">
            <div className="text-[10px] text-fg-muted">内圆角</div>
            <div className="text-fg font-medium mt-0.5">12px</div>
          </div>
          <div className="rounded-control bg-well px-2.5 py-2 border border-line">
            <div className="text-[10px] text-fg-muted">描边</div>
            <div className="text-fg font-medium mt-0.5">1px 8%</div>
          </div>
        </div>
      </Collapsible>

      <Collapsible title="动效阻尼参数" badge="已校准">
        <div className="font-mono-num text-[11px] space-y-1">
          <div className="flex justify-between">
            <span className="text-fg-muted">SPRING_SNAPPY</span>
            <span className="text-fg">460 / 34 / 0.72</span>
          </div>
          <div className="flex justify-between">
            <span className="text-fg-muted">SPRING_SMOOTH</span>
            <span className="text-fg">320 / 30 / 0.90</span>
          </div>
        </div>
      </Collapsible>
    </div>
  );
}
