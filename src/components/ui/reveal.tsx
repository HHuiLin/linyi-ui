"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait after entering the viewport (for gentle staggering). */
  delay?: number;
  /** Vertical travel in px before settling. */
  y?: number;
  /** Seconds. Homepage micro-motion uses about 0.24; large legacy blocks use 0.38. */
  duration?: number;
  /** Start as soon as the element enters, instead of waiting for the bottom 8%. */
  immediate?: boolean;
}

/**
 * Fades and settles content upward the first time it scrolls into view.
 * Transform is skipped automatically for prefers-reduced-motion via the app-level MotionConfig.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
  duration = 0.38,
  immediate = false,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: immediate ? "0px" : "0px 0px -8% 0px" }}
      transition={{ duration, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
