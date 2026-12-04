"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_PROGRESS, SPRING_SNAPPY } from "@/lib/motion";
import { capturePointer, useDragGate } from "@/lib/touch";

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
  const handleRef = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const initialPos = clampPercent(position ?? defaultPosition);
  const posMV = useMotionValue(initialPos);
  const smoothPos = useSpring(posMV, SPRING_PROGRESS);
  const activePos = reduce ? posMV : smoothPos;
  const clipPath = useTransform(activePos, (v) => `inset(0 ${(100 - v).toFixed(2)}% 0 0)`);
  const lineX = useTransform(activePos, (v) => `calc(${v}cqw - 0.75px)`);
  const handleX = useTransform(activePos, (v) => `calc(${v}cqw - 16px)`);
  const beforeLabelOpacity = useTransform(activePos, (v) => (v > 14 ? 1 : 0));
  const afterLabelOpacity = useTransform(activePos, (v) => (v < 86 ? 1 : 0));

  const draggingRef = React.useRef(false);
  // 触屏上横着拖才动分割线，竖着滑过去交给页面；轻点一下跳到那一点
  const gate = useDragGate(frameRef, "x");
  const [dragging, setDragging] = React.useState(false);
  const [ariaPos, setAriaPos] = React.useState(() => Math.round(initialPos));

  const isControlled = position !== undefined;

  const syncAriaDom = (rounded: number) => {
    const el = handleRef.current;
    if (!el) return;
    el.setAttribute("aria-valuenow", String(rounded));
    el.setAttribute("aria-valuetext", `${rounded}%`);
  };

  React.useEffect(() => {
    if (draggingRef.current) return;
    if (isControlled && position !== undefined) {
      const clamped = clampPercent(position);
      posMV.set(clamped);
      const rounded = Math.round(clamped);
      syncAriaDom(rounded);
      setAriaPos(rounded);
    }
  }, [isControlled, position, posMV]);

  const setPos = (next: number, instant = false, commitState = true) => {
    const clamped = clampPercent(next);
    if (instant) {
      posMV.jump(clamped);
    } else {
      posMV.set(clamped);
    }
    const rounded = Math.round(clamped);
    syncAriaDom(rounded);
    if (!commitState) return;
    setAriaPos(rounded);
    onPositionChange?.(clamped);
  };

  const posFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return null;
    return ((clientX - rect.left) / rect.width) * 100;
  };

  const updateFromClientX = (clientX: number, instant = false, commitState = false) => {
    const pct = posFromClientX(clientX);
    if (pct !== null) setPos(pct, instant, commitState);
  };

  const endDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    const current = posMV.get();
    const rounded = Math.round(current);
    syncAriaDom(rounded);
    setAriaPos(rounded);
    onPositionChange?.(current);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 15 : 5;
    const current = posMV.get();
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setPos(current - step, false, true);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setPos(current + step, false, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      setPos(0, false, true);
    } else if (e.key === "End") {
      e.preventDefault();
      setPos(100, false, true);
    }
  };

  return (
    <div
      ref={frameRef}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        const frame = e.currentTarget;
        gate.down(e, (origin) => {
          draggingRef.current = true;
          setDragging(true);
          capturePointer(frame, origin.pointerId, true);
          updateFromClientX(origin.clientX, false, false);
        });
      }}
      onPointerMove={(e) => {
        if (!gate.move(e) || !draggingRef.current) return;
        updateFromClientX(e.clientX, true, false);
      }}
      onPointerUp={(e) => {
        if (gate.up(e).tap) setPos(posFromClientX(e.clientX) ?? posMV.get());
        endDrag();
      }}
      onPointerCancel={() => {
        gate.cancel();
        endDrag();
      }}
      className={cn(
        "relative w-full overflow-hidden rounded-well border border-line-strong select-none touch-pan-y",
        dragging ? "cursor-ew-resize" : "cursor-col-resize",
        className
      )}
      style={{ containerType: "inline-size" }}
    >
      {/* After layer (right / full background) */}
      <div className="absolute inset-0">{after}</div>

      {/* Before layer (left / clipped via GPU motion value) */}
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        {before}
      </motion.div>

      {/* Optional labels driven via GPU opacity (zero React re-render on drag) */}
      {beforeLabel && (
        <motion.span
          style={{ opacity: beforeLabelOpacity }}
          className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-pill bg-black/35 px-2 py-0.5 font-mono-num text-[10px] text-white backdrop-blur-xs"
        >
          {beforeLabel}
        </motion.span>
      )}
      {afterLabel && (
        <motion.span
          style={{ opacity: afterLabelOpacity }}
          className="pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-pill bg-accent-soft border border-accent-border px-2 py-0.5 font-mono-num text-[10px] text-accent"
        >
          {afterLabel}
        </motion.span>
      )}

      {/* 分割线用容器宽度做位移，不动画 left */}
      <motion.div
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[1.5px] bg-white/90"
        style={{ x: lineX }}
      />
      <motion.div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ariaPos}
        aria-valuetext={`${ariaPos}%`}
        onKeyDown={handleKeyDown}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          gate.down(e, (origin) => {
            draggingRef.current = true;
            setDragging(true);
            if (frameRef.current) capturePointer(frameRef.current, origin.pointerId, true);
          });
        }}
        animate={reduce ? undefined : { scale: dragging ? 1.04 : 1 }}
        transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
        style={{ x: handleX, y: "-50%" }}
        className="pointer-events-auto absolute top-1/2 left-0 z-20 flex h-8 w-8 items-center justify-center rounded-pill bg-white/95 text-neutral-900 shadow-[0_4px_12px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
      </motion.div>
    </div>
  );
}
