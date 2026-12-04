import type { TargetAndTransition, Transition } from "motion/react";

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

/* ───────────────────────── 进出配方 ─────────────────────────
 * 动效观感以 beUI 为准，见 docs/参照拆解/底座与站点表达.md 第二章。
 * 换内容一律从这里取，组件里不手写进出初值。
 */

/** 离场：减速曲线、比进场短。干脆收尾，不拖到最后一帧才走。 */
export const EASE_LEAVE: Transition = {
  duration: 0.16,
  ease: [0.16, 1, 0.3, 1],
};

/** 减弱动效下的零时长直达过渡。 */
export const INSTANT_TRANSITION: Transition = {
  duration: 0,
};

/** 面板离场：更短，给新面板让位。 */
export const EASE_LEAVE_PANEL: Transition = {
  duration: 0.12,
  ease: [0.16, 1, 0.3, 1],
};

/** 减弱动效时的进场和离场：只剩透明度。 */
export const FADE_REDUCED_IN: Transition = { duration: 0.12 };
export const FADE_REDUCED_OUT: Transition = { duration: 0.08 };

/** 连续形变：外框、按钮和伸出的文字共用，偏软、带一点回弹。 */
export const SPRING_CONTINUITY: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 17,
  mass: 0.85,
};

/** 拖动松手归位：重一点，跟手后稳稳停住。 */
export const SPRING_SETTLE: Transition = {
  type: "spring",
  stiffness: 560,
  damping: 48,
  mass: 0.82,
  restDelta: 0.5,
  restSpeed: 8,
};

/** 虚化阶梯：换掉的东西越大，虚化越重。到达时回到 0。 */
export const BLUR = {
  /** 按钮里的一个词或一个图标 */
  word: 2,
  /** 上卷、逐字 */
  roll: 3,
  /** 伸出来的标签文字 */
  label: 4,
  /** 一整块面板进场 */
  panel: 6,
  /** 一整块面板离场 */
  panelLeave: 5,
} as const;

const blur = (px: number) => `blur(${px}px)`;
const CLEAR = "blur(0px)";

/** 一组进出状态，直接展开到 motion 元素上：`<motion.span {...recipe} />` */
export interface MotionRecipe {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  exit: TargetAndTransition;
}

const reducedRecipe = (): MotionRecipe => ({
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: FADE_REDUCED_IN },
  exit: { opacity: 0, transition: FADE_REDUCED_OUT },
});

/** 换一个词：从略小、略虚处收清晰，旧词缩一点离开。 */
export function swapTextRecipe(reduced = false): MotionRecipe {
  if (reduced) return reducedRecipe();
  return {
    initial: { opacity: 0, scale: 0.9, filter: blur(BLUR.word) },
    animate: { opacity: 1, scale: 1, y: "0%", filter: CLEAR, transition: SPRING_SWAP },
    exit: { opacity: 0, scale: 0.96, filter: blur(BLUR.word), transition: EASE_LEAVE },
  };
}

/** 换一个图标：从很小处长出来，旧图标缩回去。 */
export function swapIconRecipe(reduced = false): MotionRecipe {
  if (reduced) return reducedRecipe();
  return {
    initial: { opacity: 0, scale: 0.25, filter: blur(BLUR.word) },
    animate: { opacity: 1, scale: 1, y: 0, filter: CLEAR, transition: SPRING_SWAP },
    exit: { opacity: 0, scale: 0.25, filter: blur(BLUR.word), transition: EASE_LEAVE },
  };
}

/** 上卷：新内容从下方卷上来，旧内容朝上走。`unit` 为 "%" 时用于文字，"px" 时用于图标。 */
export function rollRecipe(reduced = false, unit: "%" | "px" = "%", direction: 1 | -1 = 1): MotionRecipe {
  if (reduced) return reducedRecipe();
  const d = unit === "%" ? 90 : 12;
  const at = (n: number) => (unit === "%" ? `${n}%` : n);
  return {
    initial: { opacity: 0, y: at(d * direction), filter: blur(BLUR.roll) },
    animate: { opacity: 1, scale: 1, y: at(0), filter: CLEAR, transition: SPRING_SWAP },
    exit: { opacity: 0, y: at(-d * direction), filter: blur(BLUR.roll), transition: { ...EASE_LEAVE, duration: 0.14 } },
  };
}

/** 面板换内容：新面板从下方或侧面带虚化进来，旧面板短促让位。`axis` 为 "x" 时按方向左右进出。 */
export function panelRecipe(reduced = false, axis: "x" | "y" = "y", direction: 1 | -1 = 1): MotionRecipe {
  if (reduced) return reducedRecipe();
  const enter = axis === "y" ? { y: 8 } : { x: 14 * direction };
  const leave = axis === "y" ? { y: -5 } : { x: -10 * direction };
  return {
    initial: { opacity: 0, ...enter, filter: blur(BLUR.panel) },
    animate: { opacity: 1, x: 0, y: 0, filter: CLEAR, transition: SPRING_SWAP },
    exit: { opacity: 0, ...leave, filter: blur(BLUR.panelLeave), transition: EASE_LEAVE_PANEL },
  };
}

/** 伸出的标签：跟外框同一条连续弹簧，只从虚到清晰。 */
export function revealLabelRecipe(reduced = false): MotionRecipe {
  if (reduced) return reducedRecipe();
  return {
    initial: { opacity: 0, filter: blur(BLUR.label) },
    animate: { opacity: 1, filter: CLEAR, transition: SPRING_CONTINUITY },
    exit: { opacity: 0, filter: blur(BLUR.label), transition: SPRING_CONTINUITY },
  };
}

/** 错峰：第 index 个的延迟。总错峰封顶 cap 秒，个数再多也不拖。 */
export function staggerDelay(index: number, count: number, step = 0.025, cap = 0.6): number {
  if (count <= 1 || index <= 0) return 0;
  const gap = Math.min(step, cap / (count - 1));
  return Math.min(index, count - 1) * gap;
}

/** 按下：按钮 0.97；列表里的小圆钮用 0.95。 */
export const PRESS_SCALE = 0.97;
export const PRESS_SCALE_SMALL = 0.95;
