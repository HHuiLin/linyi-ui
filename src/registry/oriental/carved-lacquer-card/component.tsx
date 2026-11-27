"use client";

import * as React from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";

export type LacquerCraft = "cinnabar" | "black" | "xipi";

export interface CarvedLacquerCardProps {
  lacquer?: LacquerCraft;
  onLacquerChange?: (next: LacquerCraft) => void;
  polish?: number;
  title?: string;
  edition?: string;
  compact?: boolean;
  className?: string;
}

const LACQUER_SPECS: Record<
  LacquerCraft,
  { label: string; outerBg: string; innerBg: string; rim: string; sheen: string; accent: string; note: string }
> = {
  cinnabar: {
    label: "剔红朱漆",
    outerBg: "linear-gradient(155deg, var(--oriental-lacquer-red, #8F251A) 0%, var(--oriental-carved-cinnabar-outer-bg-2, #63160F) 56%, var(--oriental-carved-cinnabar-outer-bg-3, #450D08) 100%)",
    innerBg: "radial-gradient(125% 100% at 28% 14%, var(--oriental-carved-cinnabar-inner-bg-1, #A52E22) 0%, var(--oriental-carved-cinnabar-inner-bg-2, #781D14) 58%, var(--oriental-carved-cinnabar-inner-bg-3, #52110B) 100%)",
    rim: "rgba(255, 214, 194, 0.28)",
    sheen: "rgba(255, 228, 212, 0.34)",
    accent: "var(--oriental-gold, #F3D3A0)",
    note: "百道大漆层层堆厚，色沉如丹，触目温润。",
  },
  black: {
    label: "黑推光漆",
    outerBg: "linear-gradient(155deg, var(--oriental-carved-black-outer-bg-1, #24211E) 0%, var(--oriental-lacquer-black, #141210) 58%, var(--oriental-carved-black-outer-bg-3, #0A0908) 100%)",
    innerBg: "radial-gradient(125% 100% at 26% 16%, var(--oriental-carved-black-inner-bg-1, #2C2925) 0%, var(--oriental-carved-black-inner-bg-2, #161412) 58%, var(--oriental-carved-black-inner-bg-3, #0E0D0C) 100%)",
    rim: "rgba(242, 224, 186, 0.22)",
    sheen: "rgba(248, 238, 218, 0.24)",
    accent: "var(--oriental-cinnabar, #DA523B)",
    note: "掌心推光成镜，暗黑中泛暖金包浆微光。",
  },
  xipi: {
    label: "犀皮斑漆",
    outerBg: "linear-gradient(155deg, var(--oriental-carved-xipi-outer-bg-1, #3D281D) 0%, var(--oriental-carved-xipi-outer-bg-2, #241710) 56%, var(--oriental-carved-xipi-outer-bg-3, #140C08) 100%)",
    innerBg:
      "radial-gradient(64% 58% at 28% 28%, rgba(186, 118, 54, 0.42), transparent 65%), radial-gradient(58% 52% at 76% 72%, rgba(168, 48, 32, 0.38), transparent 64%), linear-gradient(155deg, var(--oriental-carved-xipi-inner-bg-1, #2D1D14) 0%, var(--oriental-carved-xipi-inner-bg-2, #19100B) 100%)",
    rim: "rgba(226, 184, 122, 0.30)",
    sheen: "rgba(248, 218, 166, 0.30)",
    accent: "var(--oriental-gold, #E2BA78)",
    note: "红黄黑三色起伏打磨，显现云霞斑斓漆理。",
  },
};

const LACQUER_ORDER: LacquerCraft[] = ["cinnabar", "black", "xipi"];

export function CarvedLacquerCard({
  lacquer,
  onLacquerChange,
  polish = 0.85,
  title = "推光大漆 · 典藏匣",
  edition = "LACQUERWARE · NO.14",
  compact = false,
  className,
}: CarvedLacquerCardProps) {
  const [internal, setInternal] = React.useState<LacquerCraft>(lacquer ?? "cinnabar");
  // 高光跟随属于逐帧高频数据：用 MotionValue 直驱 transform 与 opacity，绕过 React 重渲染
  const glintX = useMotionValue(32);
  const glintY = useMotionValue(22);
  const glintOpacity = useMotionValue(0.45 * polish);
  const glintTx = useTransform(glintX, (v) => `${v - 50}%`);
  const glintTy = useTransform(glintY, (v) => `${v - 50}%`);

  React.useEffect(() => {
    glintOpacity.set(0.45 * polish);
  }, [polish, glintOpacity]);

  React.useEffect(() => {
    if (lacquer) setInternal(lacquer);
  }, [lacquer]);

  const active = lacquer ?? internal;
  const st = LACQUER_SPECS[active];

  const cycle = () => {
    const next = LACQUER_ORDER[(LACQUER_ORDER.indexOf(active) + 1) % LACQUER_ORDER.length];
    setInternal(next);
    onLacquerChange?.(next);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    glintX.set(((e.clientX - r.left) / r.width) * 100);
    glintY.set(((e.clientY - r.top) / r.height) * 100);
    glintOpacity.set(polish);
  };

  const handleLeave = () => {
    glintOpacity.set(0.45 * polish);
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={SPRING_SNAPPY}
      onClick={cycle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cycle();
        }
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      aria-label={`漆器层卡，当前：${st.label}，点击切换漆面`}
      className={cn(
        "relative w-full rounded-[20px] p-2 cursor-pointer select-none transition-[background,box-shadow] duration-500 outline-none focus-visible:ring-2 focus-visible:ring-accent",
        compact ? "max-w-[272px]" : "max-w-[420px]",
        className
      )}
      style={{
        background: st.outerBg,
        boxShadow:
          "0 20px 38px -18px rgba(0, 0, 0, 0.56), inset 0 1.5px 1px rgba(255, 240, 224, 0.26), inset 0 -2px 6px rgba(0, 0, 0, 0.52)",
      }}
    >
      {/* Inner stepped lacquer bezel */}
      <div
        className={cn(
          "relative overflow-hidden rounded-[13px] text-[color:var(--oriental-carved-inner-fg,#F7F1E8)] transition-[background,border-color,box-shadow] duration-500 flex flex-col justify-between",
          compact ? "min-h-[144px] p-4" : "min-h-[186px] p-5"
        )}
        style={{
          background: st.innerBg,
          border: `1px solid ${st.rim}`,
          boxShadow: "inset 0 2px 6px rgba(255, 244, 228, 0.16), inset 0 -10px 22px rgba(0, 0, 0, 0.36)",
        }}
      >
        {/* Hand-polished mirror lacquer highlight */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            x: glintTx,
            y: glintTy,
            opacity: glintOpacity,
            background: `radial-gradient(circle 140px at 50% 50%, ${st.sheen} 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="font-mono-num text-[10px] tracking-[0.16em]" style={{ color: st.accent }}>
            {edition}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={active}
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 3 }}
              transition={EASE_OUT}
              className="rounded-full px-2 py-0.5 text-[10px] font-serif bg-white/10"
            >
              {st.label}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative z-10 space-y-1.5 pt-4">
          <div className={cn("font-serif font-medium tracking-wide", compact ? "text-sm" : "text-lg")}>
            {title}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 0.78, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={EASE_OUT}
              className="text-[11px] leading-relaxed"
            >
              {st.note}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 text-[10px] font-mono-num opacity-60">
          <span>多层堆漆包浆</span>
          <span>点击切换漆艺</span>
        </div>
      </div>
    </motion.div>
  );
}
