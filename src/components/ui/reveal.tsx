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
}

/**
 * Fades and settles content upward the first time it scrolls into view.
 * Transform is skipped automatically for prefers-reduced-motion via the app-level MotionConfig.
 */
export function Reveal({ children, className, delay = 0, y = 14 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
