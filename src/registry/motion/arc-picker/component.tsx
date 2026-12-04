"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { PRESS_SCALE_SMALL, SPRING_SMOOTH, SPRING_SNAPPY, swapTextRecipe } from "@/lib/motion";

export interface ArcPickerOption {
  value: string;
  label: string;
  display?: string;
  hint?: string;
}

export interface ArcPickerProps {
  options: ArcPickerOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  radius?: number;
  ariaLabel?: string;
  className?: string;
}

export function ArcPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  radius = 96,
  ariaLabel = "弧形选择器",
  className,
}: ArcPickerProps) {
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? options[Math.floor(options.length / 2)]?.value ?? options[0]?.value ?? ""
  );
  const stopRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const uid = React.useId();
  const reduce = useReducedMotion() ?? false;
  const labelRecipe = swapTextRecipe(reduce);

  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === activeValue)
  );
  const currentOption = options[activeIndex];

  const paddingX = 28;
  const paddingTop = 24;
  const width = radius * 2 + paddingX * 2;
  const height = radius + paddingTop + 34;
  const cx = width / 2;
  const cy = radius + paddingTop;

  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;
  const progressRatio = options.length > 1 ? activeIndex / (options.length - 1) : 1;

  const selectIndex = (nextIdx: number, moveFocus = false) => {
    if (!options.length) return;
    const clamped = ((nextIdx % options.length) + options.length) % options.length;
    const target = options[clamped];
    if (!target) return;
    if (!isControlled) {
      setInternalValue(target.value);
    }
    onValueChange?.(target.value);
    if (moveFocus) {
      stopRefs.current[clamped]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (!options.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      selectIndex(idx + 1, true);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      selectIndex(idx - 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectIndex(options.length - 1, true);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      style={{ width, height }}
      className={cn("relative select-none", className)}
    >
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <path
          d={arcPath}
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <motion.path
          d={arcPath}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: progressRatio }}
          transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
        />
      </svg>

      {options.map((opt, i) => {
        const angle =
          options.length > 1
            ? Math.PI - (i / (options.length - 1)) * Math.PI
            : Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy - Math.sin(angle) * radius;
        const active = i === activeIndex;

        return (
          <motion.button
            key={opt.value}
            ref={(el) => {
              stopRefs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.display ?? opt.label}
            tabIndex={active ? 0 : -1}
            onClick={() => selectIndex(i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-pill font-mono-num text-[11px] flex items-center justify-center cursor-pointer touch-manipulation outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
              active ? "text-white font-semibold" : "text-fg-secondary"
            )}
            style={{ left: x, top: y }}
          >
            {active ? (
              <motion.span
                layoutId={`arc-orb-${uid}`}
                transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
                className="absolute inset-0 rounded-pill bg-accent"
                style={{
                  boxShadow: "0 6px 16px -4px rgba(var(--accent-rgb), 0.55)",
                }}
              />
            ) : (
              <span className="absolute inset-1 rounded-pill bg-surface border border-line-strong" />
            )}
            <span className="relative z-10">{opt.label}</span>
          </motion.button>
        );
      })}

      {currentOption && (
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center pointer-events-none">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={currentOption.value}
              initial={labelRecipe.initial}
              animate={labelRecipe.animate}
              exit={labelRecipe.exit}
              className="text-center"
            >
              <div className="font-mono-num text-sm font-semibold text-fg">
                {currentOption.display ?? currentOption.label}
              </div>
              {currentOption.hint && (
                <div className="text-[10px] text-fg-muted mt-0.5">
                  {currentOption.hint}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
