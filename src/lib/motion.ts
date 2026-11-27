import type { Transition } from "motion/react";

/**
 * Linyi UI unified physical motion tokens.
 * Calibrated for crisp tactile response without sluggish overshoot.
 */
export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 34,
  mass: 0.72,
};

export const SPRING_SMOOTH: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const SPRING_BOUNCY: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 22,
  mass: 0.78,
};

export const EASE_OUT: Transition = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1],
};
