"use client";

import { GongbiFrame, type GongbiFormat } from "./component";

export interface GongbiFrameDemoProps {
  format?: GongbiFormat;
  compact?: boolean;
}

/** 演示画心：用渐变画一枝写意荷叶，不依赖图片资源 */
function Painting() {
  return (
    <div
      aria-hidden="true"
      className="h-full w-full"
      style={{
        background: [
          "radial-gradient(28% 22% at 38% 42%, color-mix(in oklab, var(--oriental-mount-ink, #2F3A33) 70%, transparent), transparent 72%)",
          "radial-gradient(18% 14% at 62% 34%, color-mix(in oklab, var(--oriental-mount-ink, #2F3A33) 45%, transparent), transparent 70%)",
          "linear-gradient(100deg, transparent 49.4%, color-mix(in oklab, var(--oriental-mount-ink, #2F3A33) 55%, transparent) 49.6% 50.2%, transparent 50.4%)",
          "radial-gradient(9% 7% at 70% 64%, color-mix(in oklab, var(--oriental-cinnabar, #C23B26) 55%, transparent), transparent 75%)",
        ].join(", "),
      }}
    />
  );
}

export function GongbiFrameDemo({ format = "album", compact = false }: GongbiFrameDemoProps) {
  return (
    <div className="flex w-full justify-center py-2">
      <GongbiFrame key={format} format={format} title="墨荷" caption={compact ? undefined : "仿宋人笔意"} className={compact && format === "horizontal" ? "max-w-[420px]" : undefined}>
        <Painting />
      </GongbiFrame>
    </div>
  );
}
