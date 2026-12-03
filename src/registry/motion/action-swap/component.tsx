"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig, type Variants } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { EASE_EXIT, SPRING_SMOOTH, SPRING_SWAP } from "@/lib/motion";

export type ActionSwapAnimation = "blur" | "roll" | "cascade";

export interface ActionSwapItem {
  /** 唯一标识，也是按钮的值 */
  id: string;
  /** 这一项显示的文字；纯图标时不显示 */
  label: React.ReactNode;
  /** 这一项的图标，放在文字前面 */
  icon?: React.ReactNode;
  /** 这一项的读屏名称；纯图标时没有它就取字符串文字 */
  ariaLabel?: string;
  /** 换到这一项时播报的话，例如「已复制」。不填就取读屏名称或字符串文字 */
  announcement?: string;
}

export const actionSwapVariants = cva(
  "relative inline-flex select-none items-center justify-center overflow-hidden rounded-pill font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        surface: "border border-line-strong bg-surface text-fg hover:bg-surface-hover",
        dark: "bg-inverse text-fg-inverse hover:opacity-90",
        accent: "bg-accent text-accent-fg hover:bg-accent-hover",
        ghost: "text-fg-secondary hover:bg-surface-hover hover:text-fg",
      },
      size: {
        sm: "h-control-sm gap-1.5 px-3 text-xs",
        md: "h-control-md gap-2 px-4 text-xs",
        lg: "h-control-lg gap-2 px-5 text-sm",
        icon: "size-control-md p-0",
      },
    },
    defaultVariants: { variant: "surface", size: "md" },
  }
);

const SWAP_BLUR = "blur(2px)";
const ROLL_BLUR = "blur(3px)";
const LETTER_GAP = 0.025;

const TEXT_MOTION: Record<"blur" | "roll", Variants> = {
  blur: {
    enter: { opacity: 0, scale: 0.9, filter: SWAP_BLUR },
    rest: { opacity: 1, scale: 1, y: "0%", filter: "blur(0px)", transition: SPRING_SWAP },
    leave: { opacity: 0, scale: 0.96, filter: SWAP_BLUR, transition: EASE_EXIT },
  },
  roll: {
    enter: { opacity: 0, y: "90%", filter: ROLL_BLUR },
    rest: { opacity: 1, scale: 1, y: "0%", filter: "blur(0px)", transition: SPRING_SWAP },
    leave: { opacity: 0, y: "-90%", filter: ROLL_BLUR, transition: EASE_EXIT },
  },
};

const ICON_MOTION: Record<"blur" | "roll", Variants> = {
  blur: {
    enter: { opacity: 0, scale: 0.3, filter: SWAP_BLUR },
    rest: { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transition: SPRING_SWAP },
    leave: { opacity: 0, scale: 0.3, filter: SWAP_BLUR, transition: EASE_EXIT },
  },
  roll: {
    enter: { opacity: 0, y: 12, filter: ROLL_BLUR },
    rest: { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transition: SPRING_SWAP },
    leave: { opacity: 0, y: -12, filter: ROLL_BLUR, transition: EASE_EXIT },
  },
};

const LETTER_MOTION: Variants = {
  enter: { opacity: 0, y: "105%", filter: ROLL_BLUR },
  rest: (delay: number) => ({ opacity: 1, y: "0%", filter: "blur(0px)", transition: { ...SPRING_SWAP, delay } }),
  leave: (delay: number) => ({ opacity: 0, y: "-105%", filter: ROLL_BLUR, transition: { ...EASE_EXIT, delay: delay / 2 } }),
};

const STILL = { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" };

/** 按用户看到的字切分，表情和组合字不会被拆开 */
export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

export interface ActionSwapTextProps {
  /** 当前文字的标识，变了就播放一次换态 */
  value: string;
  children: React.ReactNode;
  /** 换法。默认 blur */
  animation?: ActionSwapAnimation;
  className?: string;
}

/**
 * 换态文字：标识一变，旧文字离开、新文字进来。可以单独放在一行状态文字里用。
 */
export function ActionSwapText({ value, children, animation = "blur", className }: ActionSwapTextProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const text = typeof children === "string" ? children : null;
  const letters = animation === "cascade" && text !== null && !reduce ? splitGraphemes(text) : null;
  const core = animation === "cascade" ? "roll" : animation;

  return (
    <span
      className={cn("relative -my-[0.1em] inline-block max-w-full whitespace-nowrap py-[0.1em] align-bottom", className)}
      style={{ clipPath: "inset(0 -100vw)" }}
    >
      {/* 撑开宽度的隐形副本，按钮宽度由它决定 */}
      <span aria-hidden="true" className="invisible inline-block whitespace-pre">
        {children}
      </span>
      {letters ? (
        <>
          <span className="sr-only">{text}</span>
          <AnimatePresence initial={false}>
            <motion.span
              key={value}
              aria-hidden="true"
              initial="enter"
              animate="rest"
              exit="leave"
              className="absolute left-0 top-[0.1em] inline-block whitespace-pre"
            >
              {letters.map((char, index) => (
                <motion.span
                  key={index}
                  custom={index * LETTER_GAP}
                  variants={LETTER_MOTION}
                  initial="enter"
                  animate="rest"
                  exit="leave"
                  className="inline-block whitespace-pre"
                >
                  {char}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </>
      ) : (
        <AnimatePresence initial={false}>
          <motion.span
            key={value}
            variants={TEXT_MOTION[core]}
            initial={reduce ? false : "enter"}
            animate={reduce ? STILL : "rest"}
            exit={reduce ? undefined : "leave"}
            className="absolute left-0 top-[0.1em] inline-block max-w-full truncate"
          >
            {children}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}

export interface ActionSwapIconProps {
  /** 当前图标的标识，变了就播放一次换态 */
  value: string;
  children: React.ReactNode;
  /** 换法。cascade 对图标按 roll 处理。默认 blur */
  animation?: ActionSwapAnimation;
  className?: string;
}

/**
 * 换态图标：标识一变，旧图标离开、新图标进来。图标对读屏隐藏。
 */
export function ActionSwapIcon({ value, children, animation = "blur", className }: ActionSwapIconProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const core = animation === "cascade" ? "roll" : animation;
  return (
    <span className={cn("relative inline-grid size-4 shrink-0 place-items-center", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          aria-hidden="true"
          variants={ICON_MOTION[core]}
          initial={reduce ? false : "enter"}
          animate={reduce ? STILL : "rest"}
          exit={reduce ? undefined : "leave"}
          className="col-start-1 row-start-1 inline-flex items-center justify-center [&_svg]:size-4"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function readableText(item: ActionSwapItem) {
  if (item.announcement) return item.announcement;
  if (item.ariaLabel) return item.ariaLabel;
  return typeof item.label === "string" ? item.label : "";
}

export interface ActionSwapProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "value" | "defaultValue" | "onChange">,
    VariantProps<typeof actionSwapVariants> {
  /** 按钮依次经过的状态，每项有文字和可选图标 */
  items: ActionSwapItem[];
  /** 当前显示哪一项，受控时传入 */
  value?: string;
  /** 非受控时一开始显示哪一项。默认第一项 */
  defaultValue?: string;
  /** 换到另一项时调用，参数是新项的标识和这一项 */
  onValueChange?: (value: string, item: ActionSwapItem) => void;
  /** 换法：虚化、上卷或逐字。默认 blur */
  animation?: ActionSwapAnimation;
  /** 只显示图标，文字只作读屏名称。size 为 icon 时默认开启 */
  iconOnly?: boolean;
  /** 每按一次前进到下一项，到末尾回到第一项。默认 true */
  cycle?: boolean;
  /** 停在第一项以外多少毫秒后自动回到第一项。不填就不回 */
  resetAfter?: number;
  /** 按下换态后用礼貌播报区读出新状态。默认 true */
  announce?: boolean;
}

/**
 * 换态按钮：一个按钮位里换几种状态。外形连续，宽度跟着文字平滑变化，文字和图标晚一步到。
 */
export function ActionSwap({
  items,
  value,
  defaultValue,
  onValueChange,
  animation = "blur",
  variant,
  size,
  iconOnly = size === "icon",
  cycle = true,
  resetAfter,
  announce = true,
  className,
  disabled,
  onClick,
  style,
  ref,
  ...rest
}: ActionSwapProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const current = value ?? inner;
  const index = Math.max(0, items.findIndex((item) => item.id === current));
  const active = items[index];
  const hasIcon = items.some((item) => item.icon);
  const [message, setMessage] = React.useState("");

  const commit = React.useCallback(
    (next: ActionSwapItem) => {
      if (value === undefined) setInner(next.id);
      onValueChange?.(next.id, next);
    },
    [onValueChange, value]
  );

  // 停在别的项一段时间后回到第一项
  React.useEffect(() => {
    if (!resetAfter || !active || index === 0 || !items[0]) return;
    const first = items[0];
    const timer = window.setTimeout(() => commit(first), resetAfter);
    return () => window.clearTimeout(timer);
  }, [active, commit, index, items, resetAfter]);

  if (!active) return null;

  const accessibleName = active.ariaLabel ?? (iconOnly && typeof active.label === "string" ? active.label : undefined);
  const glide = reduce ? { duration: 0 } : SPRING_SMOOTH;

  return (
    <>
      <motion.button
        ref={ref}
        type="button"
        disabled={disabled}
        aria-label={accessibleName}
        layout
        layoutDependency={active.id}
        whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
        transition={{ ...SPRING_SWAP, layout: glide }}
        style={{ borderRadius: 9999, ...style }}
        className={cn(actionSwapVariants({ variant, size }), className)}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || disabled || !cycle || items.length < 2) return;
          const next = items[(index + 1) % items.length];
          if (!next) return;
          commit(next);
          // 只播报按下带来的换态；自动复位和外部改值不念
          if (announce) setMessage(readableText(next));
        }}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {hasIcon ? (
          <motion.span layout="position" layoutDependency={active.id} transition={glide} className="inline-flex shrink-0">
            <ActionSwapIcon value={active.id} animation={animation}>
              {active.icon ?? null}
            </ActionSwapIcon>
          </motion.span>
        ) : null}
        {!iconOnly ? (
          <motion.span layout="position" layoutDependency={active.id} transition={glide} className="inline-flex min-w-0 max-w-full">
            <ActionSwapText value={active.id} animation={animation}>
              {active.label}
            </ActionSwapText>
          </motion.span>
        ) : null}
      </motion.button>
      {announce ? (
        <span role="status" aria-live="polite" className="sr-only">
          {message}
        </span>
      ) : null}
    </>
  );
}
