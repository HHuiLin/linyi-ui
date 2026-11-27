import type { Transition } from "motion/react";

/**
 * Linyi UI unified physical motion tokens.
 * Calibrated with low mass (0.3–0.6) and exponential deceleration [0.16, 1, 0.3, 1]
 * for immediate response and silky settlement.
 */
export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.55,
};

export const SPRING_SMOOTH: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
};

export const SPRING_BOUNCY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 24,
  mass: 0.6,
};

export const SPRING_PROGRESS: Transition = {
  type: "spring",
  stiffness: 700,
  damping: 50,
  mass: 0.5,
};

export const SPRING_KEYCAP: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 15,
  mass: 0.3,
};

export const EASE_OUT: Transition = {
  duration: 0.22,
  ease: [0.16, 1, 0.3, 1],
};

export const EASE_EXIT: Transition = {
  duration: 0.16,
  ease: [0.55, 0, 1, 0.45],
};
