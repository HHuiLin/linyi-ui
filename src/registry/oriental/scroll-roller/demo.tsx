"use client";

import { ScrollRoller } from "./component";

export interface ScrollRollerDemoProps {
  duration?: number;
  openOnView?: boolean;
  compact?: boolean;
}

export function ScrollRollerDemo({ duration = 1.2, openOnView = true, compact = false }: ScrollRollerDemoProps) {
  return (
    <div className="w-full max-w-[560px]">
      <ScrollRoller key={`${openOnView}`} label="手卷" duration={duration} openOnView={openOnView} height={compact ? "10rem" : "13rem"}>
        <div className="relative h-full w-full">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 70% at 25% 85%, color-mix(in oklab, var(--oriental-scroll-ink, #2B2A27) 32%, transparent), transparent 70%), radial-gradient(45% 55% at 70% 90%, color-mix(in oklab, var(--oriental-scroll-ink, #2B2A27) 22%, transparent), transparent 70%), radial-gradient(30% 40% at 85% 70%, color-mix(in oklab, var(--oriental-scroll-ink, #2B2A27) 14%, transparent), transparent 70%)",
            }}
          />
          <div className="absolute top-4 right-6 flex flex-col items-center gap-2 font-kai text-sm text-ink-1 [writing-mode:vertical-rl]">
            <span>溪山清远</span>
            <span
              className="inline-flex size-6 items-center justify-center rounded-[3px] text-[10px] [writing-mode:horizontal-tb]"
              style={{ background: "var(--oriental-cinnabar, #C23B26)", color: "var(--oriental-seal-yin-fg, #FBF8F1)" }}
            >
              印
            </span>
          </div>
        </div>
      </ScrollRoller>
    </div>
  );
}
