"use client";

import * as React from "react";
import { motion } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface BeforeAfterSliderProps {
  before: React.ReactNode;
  after: React.ReactNode;
  defaultPosition?: number;
  position?: number;
  onPositionChange?: (position: number) => void;
  beforeLabel?: string;
  afterLabel?: string;
  ariaLabel?: string;
  className?: string;
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function BeforeAfterSlider({
  before,
  after,
  defaultPosition = 52,
  position,
  onPositionChange,
  beforeLabel,
  afterLabel,
  ariaLabel = "前后对比滑块",
  className,
}: BeforeAfterSliderProps) {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const [internalPos, setInternalPos] = React.useState(() => clampPercent(defaultPosition));
  const [dragging, setDragging] = React.useState(false);

  const isControlled = position !== undefined;
  const pos = clampPercent(isControlled ? position : internalPos);

  const setPos = (next: number) => {
    const clamped = clampPercent(next);
    if (!isControlled) {
      setInternalPos(clamped);
    }
    onPositionChange?.(clamped);
  };

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(pct);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 15 : 5;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setPos(pos - step);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setPos(pos + step);
    } else if (e.key === "Home") {
      e.preventDefault();
      setPos(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPos(100);
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerDown={(e) => {
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      className={cn(
        "relative w-full overflow-hidden rounded-well border border-line-strong select-none touch-none",
        dragging ? "cursor-ew-resize" : "cursor-col-resize",
        className
      )}
    >
      {/* After layer (right / full background) */}
      <div className="absolute inset-0">{after}</div>

      {/* Before layer (left / clipped) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        {before}
      </div>

      {/* Optional labels */}
      {beforeLabel && pos > 14 && (
        <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-pill bg-black/35 px-2 py-0.5 font-mono-num text-[10px] text-white backdrop-blur-xs">
          {beforeLabel}
        </span>
      )}
      {afterLabel && pos < 86 && (
        <span className="pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-pill bg-accent-soft border border-accent-border px-2 py-0.5 font-mono-num text-[10px] text-accent">
          {afterLabel}
        </span>
      )}

      {/* Divider + keyboard-accessible slider handle */}
      <div
        className="absolute inset-y-0 w-[1.5px] bg-white/90 pointer-events-none z-20"
        style={{ left: `${pos}%` }}
      >
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}%`}
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging(true);
            frameRef.current?.setPointerCapture(e.pointerId);
          }}
          animate={{ scale: dragging ? 1.12 : 1 }}
          transition={SPRING_SNAPPY}
          className="pointer-events-auto absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-pill flex items-center justify-center bg-white/95 text-[#161614] shadow-[0_4px_12px_rgba(0,0,0,0.28),inset_0_1px_0_#fff] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <MoveHorizontal className="w-3.5 h-3.5" />
        </motion.div>
      </div>
    </div>
  );
}
