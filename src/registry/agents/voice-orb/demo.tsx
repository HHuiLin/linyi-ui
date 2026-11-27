"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { VoiceOrb, VOICE_ORB_LABELS, type VoiceOrbState } from "./component";

export interface VoiceOrbDemoProps {
  state?: VoiceOrbState;
  compact?: boolean;
}

const STATES: VoiceOrbState[] = ["idle", "listening", "thinking", "speaking"];

export function VoiceOrbDemo({ state = "listening", compact = false }: VoiceOrbDemoProps) {
  const [current, setCurrent] = useState<VoiceOrbState>(state);

  useEffect(() => {
    setCurrent(state);
  }, [state]);

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <VoiceOrb state={current} size="sm" onStateChange={setCurrent} />
        <span className="font-mono-num text-[10px] px-2.5 py-0.5 rounded-pill bg-surface border border-line text-fg-secondary">
          {VOICE_ORB_LABELS[current]} · 点击切换
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full max-w-[320px]">
      <div className="py-3">
        <VoiceOrb state={current} size="lg" onStateChange={setCurrent} />
      </div>

      <div
        role="group"
        aria-label="切换语音状态"
        className="inline-flex items-center gap-1 p-1 rounded-pill bg-well border border-line-well"
      >
        {STATES.map((item) => {
          const active = current === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCurrent(item)}
              className={cn(
                "px-3 h-7 rounded-pill text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "bg-surface text-fg border border-line shadow-panel"
                  : "text-fg-secondary hover:text-fg border border-transparent"
              )}
            >
              {VOICE_ORB_LABELS[item]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
