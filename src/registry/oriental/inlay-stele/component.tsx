"use client";

import * as React from "react";
import { motion, AnimatePresence, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY, swapTextRecipe } from "@/lib/motion";
import { isFinePointer } from "@/lib/touch";

export type SteleFinish = "bronze" | "stone" | "silver";

export interface SteleMetric {
  label: string;
  value: string;
}

export interface InlaySteleProps {
  finish?: SteleFinish;
  onFinishChange?: (next: SteleFinish) => void;
  luster?: number;
  eraCode?: string;
  title?: string;
  metrics?: SteleMetric[];
  compact?: boolean;
  className?: string;
}

const FINISH_STYLES: Record<
  SteleFinish,
  {
    name: string;
    bg: string;
    patina: string;
    fg: string;
    accent: string;
    border: string;
    sheen: string;
    blend: React.CSSProperties["mixBlendMode"];
  }
> = {
  bronze: {
    name: "青铜错金",
    bg: "radial-gradient(125% 100% at 22% 16%, var(--oriental-inlay-bronze-bg-1, #2A3833) 0%, var(--oriental-inlay-bronze-bg-2, #19221F) 54%, var(--oriental-inlay-bronze-bg-3, #111715) 100%)",
    patina: "radial-gradient(circle 140px at 84% 78%, rgba(74, 134, 118, 0.22), transparent 70%)",
    fg: "var(--oriental-inlay-bronze-fg, #F0EAE0)",
    accent: "var(--oriental-inlay-bronze-accent, #D6B778)",
    border: "rgba(214, 183, 120, 0.34)",
    sheen: "rgba(232, 206, 146, 0.28)",
    blend: "screen",
  },
  stone: {
    name: "素宣碑石",
    bg: "radial-gradient(125% 100% at 20% 12%, var(--oriental-inlay-stone-bg-1, #FAF8F2) 0%, var(--oriental-inlay-stone-bg-2, #EFEBE0) 58%, var(--oriental-inlay-stone-bg-3, #E4DFD2) 100%)",
    patina: "radial-gradient(circle 140px at 80% 84%, rgba(126, 114, 96, 0.14), transparent 72%)",
    fg: "var(--oriental-inlay-stone-fg, #211E1A)",
    accent: "var(--oriental-inlay-stone-accent, #9C7637)",
    border: "rgba(156, 118, 55, 0.32)",
    sheen: "rgba(255, 252, 240, 0.65)",
    blend: "multiply",
  },
  silver: {
    name: "乌银墨碑",
    bg: "radial-gradient(125% 100% at 25% 14%, var(--oriental-inlay-silver-bg-1, #252424) 0%, var(--oriental-inlay-silver-bg-2, #161515) 56%, var(--oriental-inlay-silver-bg-3, #0D0C0C) 100%)",
    patina: "radial-gradient(circle 140px at 82% 24%, rgba(196, 206, 218, 0.12), transparent 72%)",
    fg: "var(--oriental-inlay-silver-fg, #F3F2EE)",
    accent: "var(--oriental-inlay-silver-accent, #C8CFD8)",
    border: "rgba(200, 207, 216, 0.28)",
    sheen: "rgba(226, 234, 244, 0.24)",
    blend: "screen",
  },
};

const FINISH_ORDER: SteleFinish[] = ["bronze", "stone", "silver"];

const DEFAULT_METRICS: SteleMetric[] = [
  { label: "纯度", value: "99.4%" },
  { label: "器重", value: "4.82kg" },
  { label: "铭文", value: "三十字" },
];

export function InlayStele({
  finish,
  onFinishChange,
  luster = 0.75,
  eraCode = "SHANG · ZHOU",
  title = "错金云雷铭",
  metrics = DEFAULT_METRICS,
  compact = false,
  className,
}: InlaySteleProps) {
  const reduce = !!useReducedMotion();
  const textSwap = swapTextRecipe(reduce);
  const [internalFinish, setInternalFinish] = React.useState<SteleFinish>(finish ?? "bronze");
  // 光泽跟随属于逐帧高频数据：用 MotionValue 直驱 transform 与 opacity，绕过 React 重渲染
  const sheenX = useMotionValue(38);
  const sheenY = useMotionValue(30);
  const sheenOpacity = useMotionValue(luster * 0.35);
  const sheenTx = useTransform(sheenX, (v) => `${v - 50}%`);
  const sheenTy = useTransform(sheenY, (v) => `${v - 50}%`);
  const uid = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    if (finish) setInternalFinish(finish);
  }, [finish]);

  React.useEffect(() => {
    sheenOpacity.set(luster * 0.35);
  }, [luster, sheenOpacity]);

  const activeFinish = finish ?? internalFinish;
  const st = FINISH_STYLES[activeFinish];

  const cycleFinish = () => {
    const idx = FINISH_ORDER.indexOf(activeFinish);
    const next = FINISH_ORDER[(idx + 1) % FINISH_ORDER.length];
    setInternalFinish(next);
    onFinishChange?.(next);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || !isFinePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    sheenX.set(((e.clientX - r.left) / r.width) * 100);
    sheenY.set(((e.clientY - r.top) / r.height) * 100);
    sheenOpacity.set(luster);
  };

  const handleLeave = () => {
    sheenOpacity.set(luster * 0.35);
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={SPRING_SNAPPY}
      onClick={cycleFinish}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cycleFinish();
        }
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      aria-label={`错金银规格碑，当前材质：${st.name}，点击切换材质`}
      className={cn(
        "relative w-full overflow-hidden rounded-[16px] cursor-pointer select-none transition-[background,border-color,color] duration-500 outline-none focus-visible:ring-2 focus-visible:ring-accent",
        compact ? "max-w-[272px] p-4 min-h-[164px]" : "max-w-[420px] p-5 min-h-[196px]",
        "flex flex-col justify-between",
        className
      )}
      style={{
        background: st.bg,
        color: st.fg,
        border: `1px solid ${st.border}`,
        boxShadow: "0 16px 34px -18px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 250, 238, 0.14)",
      }}
    >
      {/* Patina oxidation bloom */}
      <div className="pointer-events-none absolute inset-0" style={{ background: st.patina }} />

      {/* Mineral stoneware / cast-bronze micro-grain */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        style={{ mixBlendMode: st.blend }}
      >
        <filter id={`stele-tex-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="3" seed="14" />
          <feColorMatrix type="saturate" values="0.2" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#stele-tex-${uid})`} />
      </svg>

      {/* Directional gold/silver inlay sheen */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          x: sheenTx,
          y: sheenTy,
          opacity: sheenOpacity,
          background: `radial-gradient(circle 160px at 50% 50%, ${st.sheen} 0%, transparent 70%)`,
        }}
      />

      {/* Corner recessed inlay pins */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l" style={{ borderColor: st.accent }} />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r" style={{ borderColor: st.accent }} />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l" style={{ borderColor: st.accent }} />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r" style={{ borderColor: st.accent }} />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono-num text-[10px] tracking-[0.16em]" style={{ color: st.accent }}>
          {eraCode}
        </span>
        <span className="font-serif text-xs opacity-80">{title}</span>
      </div>

      <div
        className="relative z-10 my-3 grid grid-cols-3 gap-2 py-3"
        style={{
          borderTop: `1px solid ${st.border}`,
          borderBottom: `1px solid ${st.border}`,
        }}
      >
        {metrics.map((m) => (
          <div key={m.label}>
            <div className="text-[10px] opacity-60">{m.label}</div>
            <div
              className={cn("mt-0.5 font-mono-num font-semibold", compact ? "text-xs" : "text-base")}
              style={{ color: st.accent }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-num opacity-70">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={activeFinish}
            {...textSwap}
          >
            {st.name}
          </motion.span>
        </AnimatePresence>
        <span>点击切换材质</span>
      </div>
    </motion.div>
  );
}
