"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH, SPRING_SNAPPY, INSTANT_TRANSITION } from "@/lib/motion";
import { isFinePointer } from "@/lib/touch";

export type SongHeroMood = "morning" | "night" | "qinglv";

export interface SongMistHeroProps {
  mood?: SongHeroMood;
  onMoodChange?: (next: SongHeroMood) => void;
  mistDensity?: number;
  headline?: string;
  caption?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  compact?: boolean;
  className?: string;
}

const MOOD_STYLES: Record<
  SongHeroMood,
  {
    label: string;
    canvasBg: string;
    farWash: string;
    midWash: string;
    nearWash: string;
    mistVeil: string;
    fg: string;
    fgSub: string;
    sealBg: string;
    ctaClass: string;
  }
> = {
  morning: {
    label: "素宣晨雾",
    canvasBg: "linear-gradient(180deg, var(--oriental-song-mist-morning-canvas-bg-1, #FAF8F2) 0%, var(--oriental-song-mist-morning-canvas-bg-2, #EFECE3) 62%, var(--oriental-song-mist-morning-canvas-bg-3, #E5E0D4) 100%)",
    farWash:
      "radial-gradient(62% 54% at 72% 66%, rgba(114, 120, 114, 0.24) 0%, rgba(114, 120, 114, 0.08) 54%, transparent 78%)",
    midWash:
      "radial-gradient(58% 48% at 30% 78%, rgba(72, 74, 68, 0.28) 0%, rgba(72, 74, 68, 0.09) 56%, transparent 80%)",
    nearWash:
      "radial-gradient(64% 44% at 84% 96%, rgba(34, 32, 28, 0.44) 0%, rgba(34, 32, 28, 0.14) 50%, transparent 76%)",
    mistVeil:
      "linear-gradient(180deg, rgba(250, 248, 242, 0.72) 0%, rgba(250, 248, 242, 0.18) 46%, rgba(244, 240, 232, 0.62) 72%, rgba(235, 230, 218, 0.1) 100%)",
    fg: "var(--oriental-song-mist-morning-fg, #1F1C18)",
    fgSub: "var(--oriental-song-mist-morning-fg-sub, #5B5349)",
    sealBg: "var(--oriental-song-mist-morning-seal-bg, #C23B26)",
    ctaClass: "lg-accent",
  },
  night: {
    label: "端砚夜泊",
    canvasBg: "linear-gradient(180deg, var(--oriental-song-mist-night-canvas-bg-1, #151412) 0%, var(--oriental-song-mist-night-canvas-bg-2, #1B1916) 58%, var(--oriental-song-mist-night-canvas-bg-3, #100F0D) 100%)",
    farWash:
      "radial-gradient(60% 52% at 68% 62%, rgba(214, 202, 178, 0.13) 0%, rgba(214, 202, 178, 0.04) 56%, transparent 78%)",
    midWash:
      "radial-gradient(56% 48% at 28% 80%, rgba(128, 140, 134, 0.16) 0%, rgba(128, 140, 134, 0.04) 54%, transparent 78%)",
    nearWash:
      "radial-gradient(64% 46% at 84% 96%, rgba(8, 8, 7, 0.85) 0%, rgba(8, 8, 7, 0.35) 54%, transparent 78%)",
    mistVeil:
      "linear-gradient(180deg, rgba(20, 19, 17, 0.68) 0%, rgba(240, 228, 204, 0.06) 52%, rgba(18, 17, 15, 0.72) 100%)",
    fg: "var(--oriental-song-mist-night-fg, #F3EFE6)",
    fgSub: "var(--oriental-song-mist-night-fg-sub, #A9A295)",
    sealBg: "var(--oriental-song-mist-night-seal-bg, #DA523B)",
    ctaClass: "lg-accent",
  },
  qinglv: {
    label: "青绿江山",
    canvasBg: "linear-gradient(180deg, var(--oriental-song-mist-qinglv-canvas-bg-1, #F4EFE2) 0%, var(--oriental-song-mist-qinglv-canvas-bg-2, #E7DFCA) 58%, var(--oriental-song-mist-qinglv-canvas-bg-3, #DDD4BC) 100%)",
    farWash:
      "radial-gradient(62% 54% at 72% 64%, rgba(56, 114, 102, 0.34) 0%, rgba(56, 114, 102, 0.11) 54%, transparent 78%)",
    midWash:
      "radial-gradient(58% 48% at 28% 78%, rgba(44, 88, 96, 0.36) 0%, rgba(178, 144, 84, 0.16) 58%, transparent 80%)",
    nearWash:
      "radial-gradient(64% 46% at 84% 96%, rgba(30, 64, 58, 0.52) 0%, rgba(30, 64, 58, 0.18) 52%, transparent 76%)",
    mistVeil:
      "linear-gradient(180deg, rgba(244, 239, 226, 0.7) 0%, rgba(244, 239, 226, 0.12) 48%, rgba(235, 226, 202, 0.54) 76%, transparent 100%)",
    fg: "var(--oriental-song-mist-qinglv-fg, #1D2824)",
    fgSub: "var(--oriental-song-mist-qinglv-fg-sub, #4E5C54)",
    sealBg: "var(--oriental-song-mist-qinglv-seal-bg, #C23B26)",
    ctaClass: "lg-dark",
  },
};

const MOOD_KEYS: SongHeroMood[] = ["morning", "night", "qinglv"];

export function SongMistHero({
  mood,
  onMoodChange,
  mistDensity = 0.75,
  headline = "留白见天地，烟岚分三远",
  caption = "无矢量硬边，以湿墨晕染与楮纸棉纤构建当代东方首屏画境。",
  primaryLabel = "观览雅集",
  secondaryLabel = "查阅器谱",
  onPrimaryAction,
  onSecondaryAction,
  compact = false,
  className,
}: SongMistHeroProps) {
  const [internalMood, setInternalMood] = React.useState<SongHeroMood>(mood ?? "morning");
  const [actionHint, setActionHint] = React.useState<string | null>(null);
  // 提示复位定时器：重复触发时先清除旧定时器，卸载时统一清理，避免提前复位与卸载后更新状态
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    []
  );
  const uid = React.useId().replace(/:/g, "");
  const reduce = !!useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, SPRING_SMOOTH);
  const springY = useSpring(rawY, SPRING_SMOOTH);

  const farX = useTransform(springX, (v) => -v * 10);
  const farY = useTransform(springY, (v) => -v * 6);
  const midX = useTransform(springX, (v) => -v * 20);
  const midY = useTransform(springY, (v) => -v * 10);
  const nearX = useTransform(springX, (v) => -v * 32);
  const nearY = useTransform(springY, (v) => -v * 14);

  React.useEffect(() => {
    if (mood) setInternalMood(mood);
  }, [mood]);

  const activeMood = mood ?? internalMood;
  const st = MOOD_STYLES[activeMood];

  const selectMood = (next: SongHeroMood) => {
    setInternalMood(next);
    onMoodChange?.(next);
  };

  const handlePrimary = () => {
    if (onPrimaryAction) {
      onPrimaryAction();
      return;
    }
    const nextMood = MOOD_KEYS[(MOOD_KEYS.indexOf(activeMood) + 1) % MOOD_KEYS.length];
    selectMood(nextMood);
    setActionHint(`已切换画境：${MOOD_STYLES[nextMood].label}`);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setActionHint(null), 1800);
  };

  const handleSecondary = () => {
    if (onSecondaryAction) {
      onSecondaryAction();
      return;
    }
    setActionHint(`当前三远雾度 ${Math.round(mistDensity * 100)}% · ${st.label}`);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setActionHint(null), 2000);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || !isFinePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    rawX.set((e.clientX - r.left) / r.width - 0.5);
    rawY.set((e.clientY - r.top) / r.height - 0.5);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "relative w-full overflow-hidden rounded-[18px] border border-line-strong transition duration-500 select-none",
        compact ? "max-w-[274px] min-h-[186px] p-4" : "max-w-[680px] min-h-[300px] p-6 sm:p-8",
        "flex flex-col justify-between",
        className
      )}
      style={{
        background: st.canvasBg,
        color: st.fg,
      }}
    >
      {/* Organic Far-Distance Ink Wash (Zero hard edges) */}
      <motion.div
        className="pointer-events-none absolute -inset-10"
        style={{
          background: st.farWash,
          filter: "blur(22px)",
          opacity: mistDensity,
          x: farX,
          y: farY,
        }}
      />

      {/* Mid-Distance Diffused Ink Cloud */}
      <motion.div
        className="pointer-events-none absolute -inset-10"
        style={{
          background: st.midWash,
          filter: "blur(18px)",
          opacity: mistDensity,
          x: midX,
          y: midY,
        }}
      />

      {/* Near-Distance Deep Ink Pool */}
      <motion.div
        className="pointer-events-none absolute -inset-10"
        style={{
          background: st.nearWash,
          filter: "blur(14px)",
          opacity: mistDensity,
          x: nearX,
          y: nearY,
        }}
      />

      {/* Drifting Breathing Atmospheric Mist Veil (首屏氛围云岚：长周期缓漂，减弱动态下静止) */}
      <motion.div
        aria-hidden="true"
        animate={reduce ? { x: "0%" } : { x: ["-2%", "2%", "-2%"] }}
        transition={reduce ? INSTANT_TRANSITION : { duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -inset-x-8 inset-y-0"
        style={{ background: st.mistVeil, opacity: mistDensity }}
      />

      {/* Xuan cotton-fiber grain overlay */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]">
        <filter id={`mist-fiber-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.55 1.1" numOctaves="3" seed="7" />
          <feColorMatrix type="saturate" values="0.15" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#mist-fiber-${uid})`} />
      </svg>

      {/* Top Bar: Seal + Mood Switch */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-5 rounded-[4px] flex items-center justify-center font-serif text-[10px] font-semibold text-white"
            style={{ background: st.sealBg }}
          >
            宋
          </span>
          <span className="font-mono-num text-[10px] tracking-[0.14em]" style={{ color: st.fgSub }}>
            {compact ? st.label : `SONG INK ATMOSPHERE · ${st.label}`}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-pill p-0.5" style={{ background: "rgba(128,120,108,0.14)" }}>
          {MOOD_KEYS.map((key) => {
            const active = activeMood === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectMood(key)}
                className="relative rounded-pill px-2 py-0.5 text-[10px] font-medium cursor-pointer transition-colors"
                style={{
                  color: active ? (activeMood === "night" ? "var(--oriental-song-mist-night-active-fg, #141311)" : "var(--oriental-song-mist-active-fg, #FAF8F2)") : st.fgSub,
                }}
              >
                {active && (
                  <motion.span
                    layoutId={`song-mist-mood-${uid}`}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill"
                    style={{ background: st.fg }}
                  />
                )}
                <span className="relative z-10">{MOOD_STYLES[key].label.slice(0, 2)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editorial Content */}
      <div className={cn("relative z-10 flex items-end justify-between gap-4", compact ? "pt-4" : "pt-10")}>
        <div className="space-y-2.5 max-w-md">
          <h2
            className={cn(
              "font-serif font-medium tracking-tight leading-snug",
              compact ? "text-base" : "text-2xl sm:text-3xl"
            )}
          >
            {headline}
          </h2>
          {!compact && (
            <p className="text-xs leading-relaxed" style={{ color: st.fgSub }}>
              {caption}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handlePrimary}
              className={cn("lg-btn btn-beam", st.ctaClass, compact ? "h-7 px-3 text-[11px]" : "h-9 px-5 text-xs")}
            >
              <span>{primaryLabel}</span>
            </button>
            {!compact && (
              <button
                type="button"
                onClick={handleSecondary}
                className="ui-btn ui-btn-default h-9 px-4 text-xs"
                style={
                  activeMood === "night"
                    ? {
                        color: st.fg,
                        background: "rgba(255, 250, 240, 0.08)",
                        borderColor: "rgba(255, 250, 240, 0.22)",
                      }
                    : { color: st.fg }
                }
              >
                <span>{secondaryLabel}</span>
              </button>
            )}
            {actionHint && !compact && (
              <span className="font-mono-num text-[11px]" style={{ color: st.fgSub }}>
                {actionHint}
              </span>
            )}
          </div>
        </div>

        {!compact && (
          <div
            className="hidden sm:flex flex-col items-center gap-2 rounded-[10px] px-2.5 py-3"
            style={{
              background:
                activeMood === "night" ? "rgba(255,250,240,0.06)" : "rgba(255,254,250,0.48)",
              border: "1px solid rgba(128,118,104,0.22)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
            }}
          >
            <span
              className="font-serif text-[11px] tracking-[0.28em]"
              style={{ writingMode: "vertical-rl", textOrientation: "upright", color: st.fgSub }}
            >
              溪山清远
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
