"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking";
export type VoiceOrbSize = "sm" | "md" | "lg";

const STATE_ORDER: VoiceOrbState[] = ["idle", "listening", "thinking", "speaking"];

export const VOICE_ORB_LABELS: Record<VoiceOrbState, string> = {
  idle: "静音",
  listening: "聆听",
  thinking: "思考",
  speaking: "输出",
};

const SIZE_MAP: Record<VoiceOrbSize, { orb: string; barMax: number; barWidth: string; gap: string }> = {
  sm: { orb: "w-16 h-16", barMax: 18, barWidth: "w-[2.5px]", gap: "gap-[3px]" },
  md: { orb: "w-20 h-20", barMax: 24, barWidth: "w-[3px]", gap: "gap-[3.5px]" },
  lg: { orb: "w-24 h-24", barMax: 30, barWidth: "w-[3.5px]", gap: "gap-1" },
};

const WAVE_BARS = [
  { listening: [0.28, 0.62, 0.28], speaking: [0.35, 0.95, 0.35], duration: 1.05, delay: 0 },
  { listening: [0.42, 0.84, 0.42], speaking: [0.5, 1.0, 0.48], duration: 0.88, delay: 0.12 },
  { listening: [0.55, 0.92, 0.55], speaking: [0.65, 1.0, 0.6], duration: 0.78, delay: 0.22 },
  { listening: [0.4, 0.8, 0.4], speaking: [0.46, 0.94, 0.46], duration: 0.94, delay: 0.14 },
  { listening: [0.26, 0.58, 0.26], speaking: [0.32, 0.86, 0.32], duration: 1.12, delay: 0.04 },
];

export interface VoiceOrbProps {
  state?: VoiceOrbState;
  size?: VoiceOrbSize;
  onStateChange?: (nextState: VoiceOrbState) => void;
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export function VoiceOrb({
  state = "listening",
  size = "md",
  onStateChange,
  showLabel = false,
  label,
  className,
}: VoiceOrbProps) {
  const prefersReduced = useReducedMotion();
  const dims = SIZE_MAP[size];
  const isActive = state !== "idle";
  const isSpeaking = state === "speaking";
  const isThinking = state === "thinking";
  const isWave = state === "listening" || state === "speaking";

  const handleCycle = () => {
    const idx = STATE_ORDER.indexOf(state);
    const next = STATE_ORDER[(idx + 1) % STATE_ORDER.length];
    onStateChange?.(next);
  };

  const orbBackground =
    state === "idle"
      ? "radial-gradient(circle at 32% 28%, var(--fg-muted) 0%, var(--fg-secondary) 56%, var(--bg-inverse) 100%)"
      : state === "thinking"
        ? "radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--status-warning) 72%, white) 0%, var(--status-warning) 56%, color-mix(in srgb, var(--status-warning) 55%, black) 100%)"
        : "radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--accent) 68%, white) 0%, var(--accent) 56%, color-mix(in srgb, var(--accent) 58%, black) 100%)";

  const orbShadow =
    state === "idle"
      ? "inset 0 2px 3px rgba(255,255,255,0.22), 0 8px 18px -8px rgba(0,0,0,0.34)"
      : state === "thinking"
        ? "inset 0 2px 3px rgba(255,255,255,0.42), 0 12px 26px -6px color-mix(in srgb, var(--status-warning) 44%, transparent)"
        : "inset 0 2px 3px rgba(255,255,255,0.48), 0 14px 30px -6px rgba(var(--accent-rgb), 0.48)";

  return (
    <div className={cn("inline-flex flex-col items-center gap-2.5", className)}>
      <div className="relative inline-flex items-center justify-center">
        {/* Concentric acoustic pulse rings */}
        {isActive && !prefersReduced && (
          <>
            <motion.span
              aria-hidden="true"
              animate={{
                scale: isThinking ? [1, 1.24, 1] : [1, 1.48],
                opacity: isThinking ? [0.4, 0.14, 0.4] : [0.46, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: isSpeaking ? 1.15 : isThinking ? 1.8 : 2.1,
                ease: isThinking ? "easeInOut" : "easeOut",
              }}
              className="absolute inset-0 rounded-pill border border-accent/55 pointer-events-none"
            />
            {isWave && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.62], opacity: [0.32, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: isSpeaking ? 1.15 : 2.1,
                  delay: isSpeaking ? 0.42 : 0.75,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-pill border border-accent/35 pointer-events-none"
              />
            )}
          </>
        )}

        <motion.button
          type="button"
          onClick={handleCycle}
          whileTap={prefersReduced ? undefined : { scale: 0.93 }}
          animate={
            prefersReduced
              ? { scale: 1 }
              : isSpeaking
                ? { scale: [1, 1.055, 1] }
                : isThinking
                  ? { scale: [1, 1.025, 1] }
                  : { scale: 1 }
          }
          transition={
            isSpeaking || isThinking
              ? { repeat: Infinity, duration: isSpeaking ? 1.25 : 1.8, ease: "easeInOut" }
              : SPRING_SNAPPY
          }
          className={cn(
            "relative rounded-pill flex items-center justify-center cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
            dims.orb
          )}
          style={{ background: orbBackground, boxShadow: orbShadow }}
          aria-label={`当前语音状态：${label ?? VOICE_ORB_LABELS[state]}，点击切换`}
        >
          {/* Specular optical rim highlight */}
          <span
            aria-hidden="true"
            className="absolute inset-[2px] rounded-pill pointer-events-none"
            style={{
              background:
                "linear-gradient(155deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.02) 46%, rgba(0,0,0,0.16) 100%)",
            }}
          />

          {/* Inner acoustic indicator */}
          <span className="relative z-10 flex items-center justify-center">
            {state === "idle" && (
              <span className="w-4 h-[2px] rounded-pill bg-white/70" aria-hidden="true" />
            )}

            {isThinking && (
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2].map((idx) => (
                  <motion.span
                    key={idx}
                    animate={prefersReduced ? { opacity: 0.85 } : { opacity: [0.35, 1, 0.35], y: [0, -2.5, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.05,
                      delay: idx * 0.16,
                      ease: "easeInOut",
                    }}
                    className="w-1.5 h-1.5 rounded-pill bg-white"
                  />
                ))}
              </span>
            )}

            {isWave && (
              <span className={cn("inline-flex items-center", dims.gap)} aria-hidden="true">
                {WAVE_BARS.map((bar, idx) => {
                  const frames = isSpeaking ? bar.speaking : bar.listening;
                  const heights = frames.map((ratio) => Math.max(5, Math.round(ratio * dims.barMax)));
                  return (
                    <motion.span
                      key={idx}
                      animate={prefersReduced ? { height: heights[1] } : { height: heights }}
                      transition={{
                        repeat: Infinity,
                        duration: bar.duration,
                        delay: bar.delay,
                        ease: "easeInOut",
                      }}
                      className={cn("rounded-pill bg-white/95 block", dims.barWidth)}
                      style={{ height: heights[0] }}
                    />
                  );
                })}
              </span>
            )}
          </span>
        </motion.button>
      </div>

      {showLabel && (
        <span className="font-mono-num text-[11px] text-fg-secondary tracking-tight">
          {label ?? VOICE_ORB_LABELS[state]}
        </span>
      )}
    </div>
  );
}
