"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SWITCH, SPRING_SWITCH_PRESS } from "@/lib/motion";
import { playSound } from "@/lib/sound";

export interface LiquidSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: "sm" | "md";
  id?: string;
  className?: string;
}

export function LiquidSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  label = "切换开关",
  size = "md",
  id,
  className,
}: LiquidSwitchProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
  const isOn = checked ?? internalChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    playSound("toggle", { on: next });
    if (checked === undefined) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  };

  const isSmall = size === "sm";
  const reduce = useReducedMotion();
  const travel = isSmall ? 14 : 18;
  const glide = reduce ? { duration: 0 } : SPRING_SWITCH;
  const press = reduce ? { duration: 0 } : SPRING_SWITCH_PRESS;
  const x = useSpring(isOn ? travel : 0, glide);
  const stretch = useSpring(1, press);

  React.useEffect(() => {
    x.set(isOn ? travel : 0);
  }, [isOn, travel, x]);

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      disabled={disabled}
      data-on={String(isOn)}
      onClick={toggle}
      onPointerDown={() => {
        if (!disabled) stretch.set(1.14);
      }}
      onPointerUp={() => stretch.set(1)}
      onPointerCancel={() => stretch.set(1)}
      onPointerLeave={() => stretch.set(1)}
      className={cn(
        "relative flex-shrink-0 touch-manipulation rounded-pill border cursor-pointer transition-[background-color,border-color,opacity] duration-300 ease-out shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)] disabled:opacity-45 disabled:cursor-not-allowed",
        isSmall ? "h-[22px] w-[38px]" : "h-[26px] w-[46px]",
        isOn
          ? "border-accent bg-accent"
          : "border-line-strong bg-well",
        className
      )}
    >
      <motion.span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[2px] left-[2px] block origin-center rounded-pill bg-white/95 shadow-[0_2px_6px_rgba(0,0,0,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.98)]",
          isSmall ? "h-[16px] w-[18px]" : "h-[20px] w-[22px]"
        )}
        style={{ x, scaleX: stretch }}
      />
    </button>
  );
}
