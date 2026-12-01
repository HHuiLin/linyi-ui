"use client";

import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogShared,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "./component";

export interface MorphingDialogDemoProps {
  compact?: boolean;
}

function Cover() {
  return (
    <div
      aria-hidden="true"
      className="h-full w-full"
      style={{
        background:
          "radial-gradient(120% 90% at 20% 10%, color-mix(in oklab, var(--accent) 38%, transparent), transparent 60%), linear-gradient(160deg, var(--bg-well), var(--line-strong))",
      }}
    />
  );
}

export function MorphingDialogDemo({ compact = false }: MorphingDialogDemoProps) {
  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="w-[240px] border border-line bg-surface">
        <MorphingDialogShared id="cover" className="h-32">
          <Cover />
        </MorphingDialogShared>
        <div className="space-y-0.5 p-3">
          <MorphingDialogShared id="title" className="text-sm font-semibold text-fg">
            汝窑天青釉洗
          </MorphingDialogShared>
          <MorphingDialogShared id="meta" className="text-[11px] text-fg-muted">
            北宋 · 瓷器 · 口径 13 厘米
          </MorphingDialogShared>
        </div>
      </MorphingDialogTrigger>
      <MorphingDialogContent className="max-w-md">
        <MorphingDialogShared id="cover" className="h-52">
          <Cover />
        </MorphingDialogShared>
        <div className="space-y-3 p-5">
          <div className="space-y-0.5">
            <MorphingDialogShared id="title">
              <MorphingDialogTitle>汝窑天青釉洗</MorphingDialogTitle>
            </MorphingDialogShared>
            <MorphingDialogShared id="meta" className="text-[11px] text-fg-muted">
              北宋 · 瓷器 · 口径 13 厘米
            </MorphingDialogShared>
          </div>
          <MorphingDialogDescription>
            {compact
              ? "釉面匀净，开片细密。"
              : "釉色介于青蓝之间，釉面匀净温润，满布细碎开片。底部有三枚支钉痕，是汝窑满釉支烧的特征。"}
          </MorphingDialogDescription>
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <MorphingDialogClose className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-3 text-xs">收起</MorphingDialogClose>
          </div>
        </div>
        <MorphingDialogClose />
      </MorphingDialogContent>
    </MorphingDialog>
  );
}
