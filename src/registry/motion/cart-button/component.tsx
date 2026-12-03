"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  BLUR,
  EASE_LEAVE,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE,
  PRESS_SCALE_SMALL,
  SPRING_SWAP,
  rollRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

function RollingQuantity({
  value,
  direction,
  reduce,
}: {
  value: number;
  direction: 1 | -1;
  reduce: boolean;
}) {
  const chars = React.useMemo(() => Array.from(String(Math.max(0, Math.round(value)))), [value]);
  const recipe = rollRecipe(reduce, "%", direction);

  return (
    <span aria-hidden="true" className="inline-flex items-center font-mono-num tabular-nums leading-none">
      {chars.map((char, idx) => (
        <span
          key={`${chars.length - idx}`}
          className="relative inline-flex h-[1.15em] items-center justify-center overflow-hidden"
        >
          <span className="invisible">{char}</span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={`${char}-${idx}`}
              {...recipe}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export interface CartButtonProps {
  /** 受控加购数量，0 表示未加入购物车 */
  quantity?: number;
  /** 非受控初始数量。默认 0 */
  defaultQuantity?: number;
  /** 数量变更回调 */
  onQuantityChange?: (quantity: number) => void;
  /** 单品最大可购数量。默认 99 */
  max?: number;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 主色调：朱砂强调或墨色主钮。默认 accent */
  tone?: "accent" | "ink";
  /** 撑满父容器定宽，不做胶囊宽度伸缩。默认 false */
  fullWidth?: boolean;
  /** 零态按钮文字。默认「加入购物车」 */
  addLabel?: string;
  /** 数量为 1 时左侧按钮读屏名。默认「移出购物车」 */
  removeLabel?: string;
  /** 数量大于 1 时左侧按钮读屏名。默认「减少一件」 */
  decrementLabel?: string;
  /** 右侧加号按钮读屏名。默认「增加一件」 */
  incrementLabel?: string;
  /** 禁用状态。默认 false */
  disabled?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
}

/**
 * 加购按钮：数量为零时展示加购主按钮，点下就地变形为步进器，减回零再收拢回主按钮。
 */
export function CartButton({
  quantity,
  defaultQuantity = 0,
  onQuantityChange,
  max = 99,
  size = "md",
  tone = "accent",
  fullWidth = false,
  addLabel = "加入购物车",
  removeLabel = "移出购物车",
  decrementLabel = "减少一件",
  incrementLabel = "增加一件",
  disabled = false,
  sound = true,
  className,
}: CartButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const safeMax = Math.max(1, Math.floor(max));

  const [innerQty, setInnerQty] = React.useState(Math.max(0, Math.min(safeMax, defaultQuantity)));
  const currentQty = Math.max(0, Math.min(safeMax, quantity ?? innerQty));
  const inCart = currentQty > 0;

  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [announcement, setAnnouncement] = React.useState("");
  const prevQtyRef = React.useRef(currentQty);
  const focusTargetRef = React.useRef<"add" | "inc" | "dec" | null>(null);

  const addBtnRef = React.useRef<HTMLButtonElement>(null);
  const decBtnRef = React.useRef<HTMLButtonElement>(null);
  const incBtnRef = React.useRef<HTMLButtonElement>(null);
  const addMeasureRef = React.useRef<HTMLSpanElement>(null);
  const stepperMeasureRef = React.useRef<HTMLSpanElement>(null);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);

  React.useEffect(() => {
    const prev = prevQtyRef.current;
    prevQtyRef.current = currentQty;
    if (prev !== currentQty) {
      setDirection(currentQty > prev ? 1 : -1);
    }
    const target = focusTargetRef.current;
    if (target === "inc" && currentQty > 0) {
      focusTargetRef.current = null;
      if (currentQty >= safeMax) decBtnRef.current?.focus();
      else incBtnRef.current?.focus();
      return;
    }
    if (target === "add" && currentQty === 0) {
      focusTargetRef.current = null;
      addBtnRef.current?.focus();
      return;
    }
    if (target === "dec" && currentQty > 0) {
      focusTargetRef.current = null;
      decBtnRef.current?.focus();
    }
  }, [currentQty, safeMax]);

  React.useLayoutEffect(() => {
    if (fullWidth) {
      setMeasuredWidth(null);
      return;
    }
    const el = inCart ? stepperMeasureRef.current : addMeasureRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width || el.offsetWidth);
      if (next > 0) setMeasuredWidth(next);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [addLabel, currentQty, fullWidth, inCart, size]);

  const commit = (nextRaw: number, userTriggered = true) => {
    if (disabled) return;
    const next = Math.max(0, Math.min(safeMax, nextRaw));
    if (next === currentQty) return;

    if (userTriggered) {
      if (currentQty === 0 && next > 0) focusTargetRef.current = "inc";
      else if (currentQty > 0 && next === 0) focusTargetRef.current = "add";
      else if (next >= safeMax && document.activeElement === incBtnRef.current) {
        focusTargetRef.current = "dec";
      }
    }

    setDirection(next > currentQty ? 1 : -1);
    if (quantity === undefined) setInnerQty(next);
    onQuantityChange?.(next);

    if (sound) {
      if (currentQty === 0 && next > 0) playSound("pop");
      else if (next === 0) playSound("wood", { pitch: 0.9 });
      else if (next > currentQty) playSound("tap", { pitch: 1.15 });
      else playSound("tap", { pitch: 0.88 });
    }

    setAnnouncement(next === 0 ? "已移出购物车" : `购物车中 ${next} 件`);
  };

  const handleStepperKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      commit(currentQty + 1);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      commit(currentQty - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      commit(1);
    } else if (event.key === "End") {
      event.preventDefault();
      commit(safeMax);
    }
  };

  const addRecipe = swapTextRecipe(reduce);
  const leftIconRecipe = rollRecipe(reduce, "px", currentQty === 1 ? -1 : 1);
  const isSm = size === "sm";
  const heightCls = isSm ? "h-control-sm text-xs" : "h-control-md text-xs";
  const stepBtnCls = isSm ? "size-7" : "size-8";

  const toneCls =
    tone === "ink"
      ? "bg-inverse text-fg-inverse border-inverse"
      : "bg-accent text-accent-fg border-accent";

  const stepBtnHoverCls =
    tone === "ink"
      ? "hover:bg-fg-inverse/15 focus-visible:ring-fg-inverse/70"
      : "hover:bg-accent-fg/15 focus-visible:ring-accent-fg/70";

  return (
    <span
      className={cn("relative inline-flex items-center", fullWidth && "w-full", className)}
      {...tapGuard.handlers}
    >
      {/* 隐形尺子：分别测量主按钮与步进器的自然宽度 */}
      {!fullWidth ? (
        <>
          <span
            ref={addMeasureRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none invisible absolute inline-flex items-center gap-1.5 whitespace-nowrap font-medium",
              isSm ? "px-3.5 text-xs" : "px-4 text-xs"
            )}
          >
            <span className="size-4 shrink-0" />
            <span>{addLabel}</span>
          </span>
          <span
            ref={stepperMeasureRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none invisible absolute inline-flex items-center gap-1 whitespace-nowrap font-medium",
              isSm ? "px-1 text-xs" : "px-1 text-xs"
            )}
          >
            <span className={stepBtnCls} />
            <span className="min-w-7 px-1 text-center font-mono-num">{Math.max(1, currentQty)}</span>
            <span className={stepBtnCls} />
          </span>
        </>
      ) : null}

      <motion.div
        data-slot="cart-button"
        data-state={inCart ? "in-cart" : "idle"}
        data-size={size}
        data-tone={tone}
        initial={false}
        animate={fullWidth ? undefined : { width: measuredWidth ?? "auto" }}
        transition={reduce ? { duration: 0 } : SPRING_SWAP}
        className={cn(
          "relative inline-flex select-none items-center justify-center overflow-hidden rounded-pill border font-medium transition-[background-color,border-color,color] duration-150",
          heightCls,
          toneCls,
          fullWidth && "w-full",
          disabled && "opacity-45"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {!inCart ? (
            <motion.button
              key="add-face"
              ref={addBtnRef}
              type="button"
              disabled={disabled}
              {...addRecipe}
              whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE }}
              onClick={(event) => {
                if (event.defaultPrevented || disabled) return;
                commit(1);
              }}
              className={cn(
                "inline-flex h-full w-full touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-pill outline-none",
                isSm ? "px-3.5" : "px-4",
                "focus-visible:ring-2 focus-visible:ring-inset",
                tone === "ink" ? "focus-visible:ring-fg-inverse/75" : "focus-visible:ring-accent-fg/75",
                "disabled:pointer-events-none"
              )}
            >
              <ShoppingCart className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{addLabel}</span>
            </motion.button>
          ) : (
            <motion.div
              key="stepper-face"
              role="group"
              aria-label={`已选 ${currentQty} 件`}
              onKeyDown={handleStepperKeyDown}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: reduce ? FADE_REDUCED_IN : SPRING_SWAP }}
              exit={{
                opacity: 0,
                transition: reduce ? FADE_REDUCED_OUT : { ...EASE_LEAVE, duration: 0.14 },
              }}
              className="inline-flex h-full w-full items-center justify-between gap-1 px-1"
            >
              <motion.button
                ref={decBtnRef}
                type="button"
                disabled={disabled}
                aria-label={currentQty === 1 ? removeLabel : decrementLabel}
                initial={reduce ? { opacity: 0 } : { x: 10, opacity: 0, scale: 0.85 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { x: 0, opacity: 1, scale: 1, transition: SPRING_SWAP }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: FADE_REDUCED_OUT }
                    : { x: 10, opacity: 0, scale: 0.85, transition: { ...EASE_LEAVE, duration: 0.14 } }
                }
                whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
                onClick={(event) => {
                  if (event.defaultPrevented || disabled) return;
                  commit(currentQty - 1);
                }}
                className={cn(
                  "inline-grid shrink-0 touch-manipulation place-items-center overflow-hidden rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:pointer-events-none",
                  stepBtnCls,
                  stepBtnHoverCls
                )}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={currentQty === 1 ? "trash" : "minus"}
                    aria-hidden="true"
                    {...leftIconRecipe}
                    className="col-start-1 row-start-1 inline-flex items-center justify-center"
                  >
                    {currentQty === 1 ? (
                      <Trash2 className="size-3.5" />
                    ) : (
                      <Minus className="size-3.5" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <motion.span
                initial={
                  reduce ? { opacity: 0 } : { opacity: 0, filter: `blur(${BLUR.roll}px)` }
                }
                animate={
                  reduce
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { opacity: 1, filter: "blur(0px)", transition: SPRING_SWAP }
                }
                exit={{ opacity: 0, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE }}
                className="inline-flex min-w-7 items-center justify-center px-1 text-center font-semibold"
              >
                <RollingQuantity value={currentQty} direction={direction} reduce={reduce} />
              </motion.span>

              <motion.button
                ref={incBtnRef}
                type="button"
                disabled={disabled || currentQty >= safeMax}
                aria-label={incrementLabel}
                initial={reduce ? { opacity: 0 } : { x: -10, opacity: 0, scale: 0.85 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { x: 0, opacity: 1, scale: 1, transition: SPRING_SWAP }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: FADE_REDUCED_OUT }
                    : { x: -10, opacity: 0, scale: 0.85, transition: { ...EASE_LEAVE, duration: 0.14 } }
                }
                whileTap={
                  reduce || disabled || currentQty >= safeMax
                    ? undefined
                    : { scale: PRESS_SCALE_SMALL }
                }
                onClick={(event) => {
                  if (event.defaultPrevented || disabled) return;
                  commit(currentQty + 1);
                }}
                className={cn(
                  "inline-grid shrink-0 touch-manipulation place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40",
                  stepBtnCls,
                  stepBtnHoverCls
                )}
              >
                <Plus className="size-3.5" aria-hidden="true" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
