"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { BLUR, EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_SWAP } from "@/lib/motion";

export interface MorphingTextProps {
  text: string;
  className?: string;
}

export function MorphingText({ text, className }: MorphingTextProps) {
  const uid = React.useId().replace(/:/g, "");
  const reduce = useReducedMotion() ?? false;

  const characters = React.useMemo(() => {
    const counts: Record<string, number> = {};
    return Array.from(text).map((char) => {
      const lower = char.toLowerCase();
      counts[lower] = (counts[lower] ?? 0) + 1;
      return {
        id: `${uid}-${lower}-${counts[lower]}`,
        label: char === " " ? "\u00A0" : char,
      };
    });
  }, [text, uid]);

  return (
    <span
      className={cn("inline-flex items-baseline whitespace-pre", className)}
      aria-label={text}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {characters.map((ch) => (
          <motion.span
            key={ch.id}
            layoutId={reduce ? undefined : ch.id}
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.9, filter: `blur(${BLUR.roll}px)` }
            }
            animate={
              reduce
                ? { opacity: 1, transition: FADE_REDUCED_IN }
                : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: SPRING_SWAP }
            }
            exit={
              reduce
                ? { opacity: 0, transition: FADE_REDUCED_OUT }
                : {
                    opacity: 0,
                    y: -6,
                    scale: 0.96,
                    filter: `blur(${BLUR.roll}px)`,
                    transition: { ...EASE_LEAVE, duration: 0.14 },
                  }
            }
            aria-hidden="true"
            className="inline-block"
          >
            {ch.label}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
