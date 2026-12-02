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

/** 弹层：更紧，不过冲。抽屉、对话框和菜单用这一组。 */
export const SPRING_PANEL: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
};

/** 图标和文字对调。 */
export const SPRING_SWAP: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
};

/** 按钮长成面板。打开和关上走同一条弹簧。 */
export const SPRING_MORPH: Transition = {
  type: "spring",
  duration: 0.5,
  bounce: 0.22,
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

/** 开关滑块：略欠阻尼，松手后轻轻越过终点再停住 */
export const SPRING_SWITCH = {
  stiffness: 380,
  damping: 26,
  mass: 0.62,
};

/** 按下时的横向拉伸，过阻尼，只拉开再收回 */
export const SPRING_SWITCH_PRESS = {
  stiffness: 520,
  damping: 36,
  mass: 0.4,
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
