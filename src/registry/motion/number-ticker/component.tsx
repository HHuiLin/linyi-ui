"use client";

import * as React from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/cn";

export interface NumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  stiffness?: number;
  damping?: number;
  locale?: string;
  className?: string;
}

export function NumberTicker({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  stiffness = 120,
  damping = 20,
  locale = "en-US",
  className,
}: NumberTickerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = React.useState(value);
  const springValue = useSpring(value, { stiffness, damping });

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, decimals]
  );

  React.useEffect(() => {
    if (prefersReducedMotion) {
      springValue.jump(value);
      setDisplay(value);
      return;
    }
    springValue.set(value);
  }, [value, prefersReducedMotion, springValue]);

  useMotionValueEvent(springValue, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (decimals === 0) {
      setDisplay(Math.round(latest));
    } else {
      const factor = 10 ** decimals;
      setDisplay(Math.round(latest * factor) / factor);
    }
  });

  const formattedDisplay = formatter.format(prefersReducedMotion ? value : display);
  const formattedTarget = `${prefix}${formatter.format(value)}${suffix}`;

  return (
    <span
      className={cn("inline-flex items-baseline font-mono-num", className)}
    >
      <span className="sr-only">{formattedTarget}</span>
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      <span aria-hidden="true">{formattedDisplay}</span>
      {suffix ? <span aria-hidden="true">{suffix}</span> : null}
    </span>
  );
}
