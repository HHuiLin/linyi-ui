"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_SNAPPY, SPRING_SWITCH } from "@/lib/motion";
import { isFinePointer } from "@/lib/touch";

export interface RefractionDockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export interface RefractionDockProps {
  items: RefractionDockItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  magnification?: number;
  distance?: number;
  baseSize?: number;
  gap?: number;
  ariaLabel?: string;
  className?: string;
}

interface DockSlotProps {
  item: RefractionDockItem;
  index: number;
  count: number;
  isActive: boolean;
  baseSize: number;
  gap: number;
  mouseRelX: MotionValue<number>;
  magnificationMv: MotionValue<number>;
  distanceMv: MotionValue<number>;
  onSelect: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}

function DockSlot({
  item,
  index,
  count,
  isActive,
  baseSize,
  gap,
  mouseRelX,
  magnificationMv,
  distanceMv,
  onSelect,
  onKeyDown,
  buttonRef,
}: DockSlotProps) {
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const reduce = useReducedMotion() ?? false;
  // 触屏没有悬停：轻点时短暂显示名称标签，作为悬停提示的回退
  const [touchPeek, setTouchPeek] = React.useState(false);
  const peekTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (peekTimer.current) clearTimeout(peekTimer.current);
    },
    []
  );

  const peekLabel = () => {
    setTouchPeek(true);
    if (peekTimer.current) clearTimeout(peekTimer.current);
    peekTimer.current = setTimeout(() => setTouchPeek(false), 1400);
  };

  // Stable slot center relative to the dock's horizontal center (immune to flex expansion jitter)
  const slotCenter = (index - (count - 1) / 2) * (baseSize + gap);

  const targetSize = useTransform(
    [mouseRelX, magnificationMv, distanceMv],
    (latest) => {
      if (reduce) return baseSize;
      const x = latest[0] as number;
      const mag = latest[1] as number;
      const dist = latest[2] as number;
      if (!Number.isFinite(x) || dist <= 0) return baseSize;
      const d = Math.abs(x - slotCenter);
      if (d >= dist) return baseSize;
      const weight = (Math.cos((d / dist) * Math.PI) + 1) / 2;
      return baseSize * (1 + (mag - 1) * weight);
    }
  );

  const smoothSize = useSpring(targetSize, SPRING_SWITCH);

  const iconScale = useTransform(smoothSize, (sz) => {
    if (reduce) return 1;
    const ratio = sz / baseSize;
    return Math.min(ratio, 1.25);
  });

  const showTooltip = hovered || focused || touchPeek;

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {showTooltip && (
          <motion.span
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.92 }}
            animate={
              reduce
                ? { opacity: 1, transition: FADE_REDUCED_IN }
                : { opacity: 1, y: 0, scale: 1, transition: SPRING_SNAPPY }
            }
            exit={
              reduce
                ? { opacity: 0, transition: FADE_REDUCED_OUT }
                : { opacity: 0, y: 3, scale: 0.94, transition: EASE_LEAVE }
            }
            role="tooltip"
            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-pill bg-inverse text-fg-inverse px-2 py-0.5 text-[10px] font-medium shadow-popover"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        ref={buttonRef}
        type="button"
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
        onClick={onSelect}
        onKeyDown={onKeyDown}
        onPointerEnter={(e) => {
          if (isFinePointer() && e.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHovered(false);
        }}
        // 触屏松手才露出标签：滑过去时浏览器会取消指针，不会走到这里
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") peekLabel();
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: smoothSize,
          height: smoothSize,
        }}
        className={cn(
          "lg-btn flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          isActive ? "lg-dark" : "lg-clear"
        )}
      >
        <motion.span
          style={{ scale: iconScale }}
          className="flex items-center justify-center"
        >
          {item.icon}
        </motion.span>
      </motion.button>

      <span
        className="w-1 h-1 rounded-pill mt-1 bg-accent transition-opacity duration-200"
        style={{ opacity: isActive ? 1 : 0 }}
      />
    </div>
  );
}

export function RefractionDock({
  items,
  activeId,
  defaultActiveId,
  onActiveChange,
  magnification = 1.38,
  distance = 120,
  baseSize = 38,
  gap = 10,
  ariaLabel = "光学悬浮导航栏",
  className,
}: RefractionDockProps) {
  const navRef = React.useRef<HTMLElement>(null);
  const buttonRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [internalActive, setInternalActive] = React.useState(
    defaultActiveId ?? items[0]?.id ?? ""
  );

  const isControlled = activeId !== undefined;
  const currentActive = isControlled ? activeId : internalActive;

  const mouseRelX = useMotionValue(Number.POSITIVE_INFINITY);
  const magnificationMv = useMotionValue(magnification);
  const distanceMv = useMotionValue(distance);

  React.useEffect(() => {
    magnificationMv.set(magnification);
  }, [magnification, magnificationMv]);

  React.useEffect(() => {
    distanceMv.set(distance);
  }, [distance, distanceMv]);

  const handleSelect = (id: string) => {
    if (!isControlled) {
      setInternalActive(id);
    }
    onActiveChange?.(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (!items.length) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      buttonRefs.current[nextIdx]?.focus();
      handleSelect(items[nextIdx].id);
    }
  };

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      // 放大跟随仅响应鼠标；触屏轻点产生的模拟指针不会触发离开事件，
      // 若不区分会让图标停留在放大态。
      onPointerMove={(e) => {
        if (!isFinePointer() || e.pointerType !== "mouse") return;
        const rect = navRef.current?.getBoundingClientRect();
        if (!rect) return;
        mouseRelX.set(e.clientX - (rect.left + rect.width / 2));
      }}
      onPointerLeave={() => {
        mouseRelX.set(Number.POSITIVE_INFINITY);
      }}
      style={{ gap }}
      className={cn(
        "lg-bar rounded-pill px-3 py-2 inline-flex items-end select-none touch-manipulation",
        className
      )}
    >
      {items.map((item, idx) => (
        <DockSlot
          key={item.id}
          item={item}
          index={idx}
          count={items.length}
          isActive={currentActive === item.id}
          baseSize={baseSize}
          gap={gap}
          mouseRelX={mouseRelX}
          magnificationMv={magnificationMv}
          distanceMv={distanceMv}
          onSelect={() => handleSelect(item.id)}
          onKeyDown={(e) => handleKeyDown(e, idx)}
          buttonRef={(el) => {
            buttonRefs.current[idx] = el;
          }}
        />
      ))}
    </nav>
  );
}
