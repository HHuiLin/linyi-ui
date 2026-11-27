"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";

export type FolioPaperTone = "xuan" | "bamboo" | "inkstone";

export interface FolioSpread {
  page: string;
  spine: string;
  leftHeading: string;
  leftBody: string;
  rightHeading: string;
  rightBody: string;
}

export interface ButterflyFolioProps {
  paperTone?: FolioPaperTone;
  spreads?: FolioSpread[];
  compact?: boolean;
  className?: string;
}

const DEFAULT_SPREADS: FolioSpread[] = [
  {
    page: "壹",
    spine: "宣和器谱",
    leftHeading: "左叶 · 考工",
    leftBody: "宋器不尚繁缛，以轮廓弧度定骨，以温润釉色养气。",
    rightHeading: "右叶 · 版式",
    rightBody: "天头疏朗，中缝以黑鱼尾居中定轴，双叶如蝶翼平展。",
  },
  {
    page: "贰",
    spine: "宣和器谱",
    leftHeading: "左叶 · 墨阶",
    leftBody: "焦、浓、重、淡、清五阶墨韵，建立不依赖重阴影的清晰主次。",
    rightHeading: "右叶 · 材质",
    rightBody: "纸面棉纤与微弱明度差并存，久读不倦，触目沉静。",
  },
  {
    page: "叁",
    spine: "宣和器谱",
    leftHeading: "左叶 · 留白",
    leftBody: "删去多余标语与装饰浮层，让排版节奏本身成为导航。",
    rightHeading: "右叶 · 传世",
    rightBody: "将古籍装帧的空间秩序转译至当代数字阅读与品牌展示。",
  },
];

const PAPER_STYLES: Record<
  FolioPaperTone,
  { bg: string; gutterBg: string; fg: string; fgSub: string; crease: string; border: string }
> = {
  xuan: {
    bg: "var(--oriental-folio-xuan-bg, #FAF8F2)",
    gutterBg: "var(--oriental-folio-xuan-gutter-bg, #F1ECE2)",
    fg: "var(--oriental-folio-xuan-fg, #1F1C18)",
    fgSub: "var(--oriental-folio-xuan-fg-sub, #5F574D)",
    crease: "rgba(56, 46, 30, 0.11)",
    border: "rgba(56, 46, 30, 0.18)",
  },
  bamboo: {
    bg: "var(--oriental-folio-bamboo-bg, #F3EBD8)",
    gutterBg: "var(--oriental-folio-bamboo-gutter-bg, #E8DEC6)",
    fg: "var(--oriental-folio-bamboo-fg, #2A2218)",
    fgSub: "var(--oriental-folio-bamboo-fg-sub, #6A5C48)",
    crease: "rgba(86, 66, 36, 0.14)",
    border: "rgba(86, 66, 36, 0.22)",
  },
  inkstone: {
    bg: "var(--oriental-folio-inkstone-bg, #191C22)",
    gutterBg: "var(--oriental-folio-inkstone-gutter-bg, #13161B)",
    fg: "var(--oriental-folio-inkstone-fg, #EFECE4)",
    fgSub: "var(--oriental-folio-inkstone-fg-sub, #A3A098)",
    crease: "rgba(0, 0, 0, 0.45)",
    border: "rgba(232, 214, 174, 0.22)",
  },
};

export function ButterflyFolio({
  paperTone = "xuan",
  spreads = DEFAULT_SPREADS,
  compact = false,
  className,
}: ButterflyFolioProps) {
  const [index, setIndex] = React.useState(0);
  const tone = PAPER_STYLES[paperTone];
  const spread = spreads[index] ?? spreads[0];

  const turn = (delta: number) => {
    setIndex((prev) => (prev + delta + spreads.length) % spreads.length);
  };

  return (
    <div
      className={cn("w-full space-y-2.5", compact ? "max-w-[274px]" : "max-w-[460px]", className)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") turn(1);
        if (e.key === "ArrowLeft") turn(-1);
      }}
    >
      <div
        className={cn(
          "relative flex overflow-hidden rounded-[12px] transition-colors duration-300",
          compact ? "h-[148px]" : "h-[206px]"
        )}
        style={{
          background: tone.bg,
          color: tone.fg,
          border: `1px solid ${tone.border}`,
          boxShadow: "0 14px 28px -18px rgba(34, 28, 18, 0.36)",
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={spread.page}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={EASE_OUT}
            className="flex h-full w-full"
          >
            {/* Left leaf with subtle paper curvature into center fold */}
            <button
              type="button"
              onClick={() => turn(-1)}
              className={cn(
                "flex-1 text-left flex flex-col justify-between cursor-pointer",
                compact ? "p-3" : "p-4"
              )}
              style={{
                background: `linear-gradient(90deg, transparent 74%, ${tone.crease} 100%)`,
              }}
            >
              <span className="font-mono-num text-[10px]" style={{ color: tone.fgSub }}>
                {spread.leftHeading}
              </span>
              <p className={cn("font-serif leading-relaxed", compact ? "text-[11px]" : "text-xs")}>
                {spread.leftBody}
              </p>
            </button>

            {/* Song-edition central spine (版心 & 黑鱼尾) */}
            <div
              className="flex w-7 flex-shrink-0 flex-col items-center justify-between py-3"
              style={{
                background: tone.gutterBg,
                borderLeft: `1px solid ${tone.border}`,
                borderRight: `1px solid ${tone.border}`,
              }}
            >
              <svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true">
                <path d="M0 0 H8 V6 L4 10 L0 6 Z" fill="currentColor" opacity="0.72" />
              </svg>
              <span
                className="font-serif text-[10px] tracking-[0.22em]"
                style={{ writingMode: "vertical-rl", textOrientation: "upright", color: tone.fgSub }}
              >
                {spread.spine}
              </span>
              <span className="font-serif text-[10px] font-semibold" style={{ color: "var(--accent)" }}>
                {spread.page}
              </span>
            </div>

            {/* Right leaf */}
            <button
              type="button"
              onClick={() => turn(1)}
              className={cn(
                "flex-1 text-left flex flex-col justify-between cursor-pointer",
                compact ? "p-3" : "p-4"
              )}
              style={{
                background: `linear-gradient(270deg, transparent 74%, ${tone.crease} 100%)`,
              }}
            >
              <span className="font-mono-num text-[10px] text-right" style={{ color: tone.fgSub }}>
                {spread.rightHeading}
              </span>
              <p className={cn("font-serif leading-relaxed", compact ? "text-[11px]" : "text-xs")}>
                {spread.rightBody}
              </p>
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <button
          type="button"
          onClick={() => turn(-1)}
          className="rounded-pill border border-line bg-surface px-3 py-1 text-fg-secondary hover:text-fg cursor-pointer transition-colors"
        >
          ← 上一叶
        </button>
        <span className="font-mono-num text-[10px] text-fg-muted">
          第 {spread.page} 叶 / 共 {spreads.length} 叶
        </span>
        <button
          type="button"
          onClick={() => turn(1)}
          className="rounded-pill border border-line bg-surface px-3 py-1 text-fg-secondary hover:text-fg cursor-pointer transition-colors"
        >
          下一叶 →
        </button>
      </div>
    </div>
  );
}
