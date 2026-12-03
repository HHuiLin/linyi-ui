"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Check, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SWAP,
  swapIconRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

type DeletePhase = "idle" | "confirm" | "deleting" | "deleted";

export interface DeleteButtonProps {
  /** 确认删除时触发，支持返回 Promise；拒绝时自动回退静止并播报失败 */
  onDelete?: () => void | Promise<void>;
  /** 静止态按钮读屏名称。默认「删除」 */
  label?: string;
  /** 取消圆钮读屏名称。默认「取消删除」 */
  cancelLabel?: string;
  /** 确认圆钮读屏名称。默认「确认删除」 */
  confirmLabel?: string;
  /** 删除完成提示文字。默认「已删除」 */
  deletedLabel?: string;
  /** 删除中保底最短展示时长（毫秒）。默认 900 */
  minDeletingMs?: number;
  /** 已删除态停留后复位时长（毫秒）。默认 1500 */
  deletedDurationMs?: number;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 禁用状态。默认 false */
  disabled?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
}

/**
 * 删除按钮：单枚胶囊内原位展开取消与确认双圆钮，确认后走异步转圈与画勾已删除，短停后自动回静止。
 */
export function DeleteButton({
  onDelete,
  label = "删除",
  cancelLabel = "取消删除",
  confirmLabel = "确认删除",
  deletedLabel = "已删除",
  minDeletingMs = 900,
  deletedDurationMs = 1500,
  size = "md",
  disabled = false,
  sound = true,
  className,
}: DeleteButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const [phase, setPhase] = React.useState<DeletePhase>("idle");
  const [announcement, setAnnouncement] = React.useState("");

  const containerRef = React.useRef<HTMLDivElement>(null);
  const idleBtnRef = React.useRef<HTMLButtonElement>(null);
  const cancelBtnRef = React.useRef<HTMLButtonElement>(null);
  const deletedMeasureRef = React.useRef<HTMLSpanElement>(null);

  const sessionRef = React.useRef(0);
  const timersRef = React.useRef<number[]>([]);
  const mountedRef = React.useRef(true);
  const pointerInsideRef = React.useRef(false);
  const shouldManageFocusRef = React.useRef(false);

  const [deletedWidth, setDeletedWidth] = React.useState<number | null>(null);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  // 确认态点击胶囊外部自动取消（补齐触屏不触发 blur 的场景）
  React.useEffect(() => {
    if (phase !== "confirm") return;
    const handleOutside = (event: PointerEvent) => {
      const node = containerRef.current;
      if (!node) return;
      if (!node.contains(event.target as Node)) {
        shouldManageFocusRef.current = false;
        setPhase("idle");
        setAnnouncement("已取消删除");
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [phase]);

  // 测量「已删除」阶段自然宽度
  React.useLayoutEffect(() => {
    const el = deletedMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width || el.offsetWidth);
      if (next > 0) setDeletedWidth(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [deletedLabel, size]);

  // 仅当焦点本来在胶囊内时，按阶段衔接焦点
  React.useEffect(() => {
    if (!shouldManageFocusRef.current) return;
    if (phase === "confirm") {
      cancelBtnRef.current?.focus();
    } else if (phase === "deleting" || phase === "deleted") {
      containerRef.current?.focus();
    } else if (phase === "idle") {
      shouldManageFocusRef.current = false;
      idleBtnRef.current?.focus();
    }
  }, [phase]);

  const waitMs = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });

  const openConfirm = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented || disabled || phase !== "idle") return;
    shouldManageFocusRef.current = Boolean(
      containerRef.current?.contains(document.activeElement)
    );
    setPhase("confirm");
    if (sound) playSound("tap", { pitch: 1.05 });
    setAnnouncement("确认要删除吗");
  };

  const cancelConfirm = (fromKeyboardOrClick = true) => {
    if (phase !== "confirm") return;
    shouldManageFocusRef.current =
      fromKeyboardOrClick && Boolean(containerRef.current?.contains(document.activeElement));
    setPhase("idle");
    if (sound) playSound("tap", { pitch: 0.8 });
    setAnnouncement("已取消删除");
  };

  const runDelete = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented || disabled || phase !== "confirm") return;
    shouldManageFocusRef.current = Boolean(
      containerRef.current?.contains(document.activeElement)
    );
    sessionRef.current += 1;
    const session = sessionRef.current;
    clearTimers();

    setPhase("deleting");
    setAnnouncement("正在删除");

    try {
      const result = onDelete?.();
      const waitFloor = reduce ? Math.min(minDeletingMs, 180) : minDeletingMs;
      if (result && typeof (result as Promise<void>).then === "function") {
        await Promise.all([result, waitMs(waitFloor)]);
      } else {
        await waitMs(waitFloor);
      }
      if (!mountedRef.current || sessionRef.current !== session) return;

      setPhase("deleted");
      if (sound) playSound("wood", { pitch: 0.96 });
      setAnnouncement(deletedLabel);

      await waitMs(deletedDurationMs);
      if (!mountedRef.current || sessionRef.current !== session) return;

      shouldManageFocusRef.current = Boolean(
        containerRef.current?.contains(document.activeElement)
      );
      setPhase("idle");
    } catch {
      if (!mountedRef.current || sessionRef.current !== session) return;
      shouldManageFocusRef.current = Boolean(
        containerRef.current?.contains(document.activeElement)
      );
      setPhase("idle");
      setAnnouncement("删除未完成，请重试");
    }
  };

  const isSm = size === "sm";
  const circlePx = isSm ? 32 : 36;
  const confirmPx = isSm ? 68 : 76;
  const roundBtnCls = isSm ? "size-7" : "size-8";

  const targetWidth: number | "auto" =
    phase === "idle" || phase === "deleting"
      ? circlePx
      : phase === "confirm"
        ? confirmPx
        : deletedWidth ?? "auto";

  const iconRecipe = swapIconRecipe(reduce);
  const textRecipe = swapTextRecipe(reduce);

  return (
    <span className={cn("inline-flex items-center", className)} {...tapGuard.handlers}>
      {/* 隐形测量「已删除」态自然宽度 */}
      <span
        ref={deletedMeasureRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none invisible absolute inline-flex items-center gap-1.5 whitespace-nowrap font-medium",
          isSm ? "px-3 text-xs" : "px-3.5 text-xs"
        )}
      >
        <span className="size-3.5 shrink-0" />
        <span>{deletedLabel}</span>
      </span>

      <motion.div
        ref={containerRef}
        tabIndex={phase === "deleting" || phase === "deleted" ? -1 : undefined}
        data-slot="delete-button"
        data-state={phase}
        data-size={size}
        initial={false}
        animate={{ width: targetWidth }}
        transition={reduce ? { duration: 0 } : SPRING_SWAP}
        onPointerDownCapture={() => {
          pointerInsideRef.current = true;
        }}
        onPointerUpCapture={() => {
          pointerInsideRef.current = false;
        }}
        onPointerCancelCapture={() => {
          pointerInsideRef.current = false;
        }}
        onBlur={(event) => {
          if (phase !== "confirm") return;
          if (pointerInsideRef.current) return;
          const nextFocus = event.relatedTarget as Node | null;
          if (nextFocus && event.currentTarget.contains(nextFocus)) return;
          cancelConfirm(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && phase === "confirm") {
            event.preventDefault();
            event.stopPropagation();
            cancelConfirm(true);
          }
        }}
        className={cn(
          "relative inline-flex select-none items-center justify-center overflow-hidden rounded-pill border outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          isSm ? "h-control-sm text-xs" : "h-control-md text-xs",
          phase === "confirm"
            ? "border-danger-border bg-surface"
            : phase === "deleting"
              ? "border-danger-border bg-danger-soft text-danger"
              : phase === "deleted"
                ? "border-line bg-surface text-fg-secondary"
                : "border-line bg-surface text-fg-muted hover:border-danger-border hover:bg-danger-soft hover:text-danger",
          disabled && "opacity-45"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {phase === "idle" ? (
            <motion.button
              key="idle"
              ref={idleBtnRef}
              type="button"
              disabled={disabled}
              aria-label={label}
              {...iconRecipe}
              whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
              onClick={openConfirm}
              className="inline-flex size-full touch-manipulation items-center justify-center rounded-pill outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:pointer-events-none"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </motion.button>
          ) : null}

          {phase === "confirm" ? (
            <motion.div
              key="confirm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: reduce ? FADE_REDUCED_IN : SPRING_SWAP }}
              exit={{
                opacity: 0,
                transition: reduce ? FADE_REDUCED_OUT : { ...EASE_LEAVE, duration: 0.12 },
              }}
              className="inline-flex size-full items-center justify-between px-0.5"
            >
              <motion.button
                ref={cancelBtnRef}
                type="button"
                aria-label={cancelLabel}
                initial={reduce ? { opacity: 0 } : { x: 10, scale: 0.7, opacity: 0 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { x: 0, scale: 1, opacity: 1, transition: SPRING_SWAP }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: FADE_REDUCED_OUT }
                    : { x: 10, scale: 0.7, opacity: 0, transition: { ...EASE_LEAVE, duration: 0.12 } }
                }
                whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
                onClick={(event) => {
                  if (event.defaultPrevented) return;
                  cancelConfirm(true);
                }}
                className={cn(
                  "inline-flex shrink-0 touch-manipulation items-center justify-center rounded-full bg-well text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                  roundBtnCls
                )}
              >
                <X className="size-3.5" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                aria-label={confirmLabel}
                initial={reduce ? { opacity: 0 } : { x: -10, scale: 0.7, opacity: 0 }}
                animate={
                  reduce
                    ? { opacity: 1, transition: FADE_REDUCED_IN }
                    : { x: 0, scale: 1, opacity: 1, transition: SPRING_SWAP }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: FADE_REDUCED_OUT }
                    : { x: -10, scale: 0.7, opacity: 0, transition: { ...EASE_LEAVE, duration: 0.12 } }
                }
                whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
                onClick={runDelete}
                className={cn(
                  "inline-flex shrink-0 touch-manipulation items-center justify-center rounded-full bg-danger text-accent-fg outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-fg/75",
                  roundBtnCls
                )}
              >
                <Check className="size-3.5" aria-hidden="true" />
              </motion.button>
            </motion.div>
          ) : null}

          {phase === "deleting" ? (
            <motion.span
              key="deleting"
              {...iconRecipe}
              aria-hidden="true"
              className="inline-flex size-full items-center justify-center"
            >
              {reduce ? (
                <span className="inline-flex items-center gap-0.5">
                  <span className="size-1 rounded-full bg-danger" />
                  <span className="size-1 rounded-full bg-danger opacity-65" />
                  <span className="size-1 rounded-full bg-danger opacity-35" />
                </span>
              ) : (
                <motion.svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="size-4 text-danger"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="5.5"
                    stroke="currentColor"
                    strokeOpacity={0.25}
                    strokeWidth={1.75}
                  />
                  <path
                    d="M8 2.5A5.5 5.5 0 0 1 13.5 8"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                  />
                </motion.svg>
              )}
            </motion.span>
          ) : null}

          {phase === "deleted" ? (
            <motion.span
              key="deleted"
              {...textRecipe}
              className={cn(
                "inline-flex size-full items-center justify-center gap-1.5 whitespace-nowrap font-medium",
                isSm ? "px-3" : "px-3.5"
              )}
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0 text-success">
                <motion.path
                  d="M3.2 8.3 6.5 11.5 12.8 4.7"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? { duration: 0.08 } : { ...EASE_OUT, duration: 0.3 }}
                />
              </svg>
              <span>{deletedLabel}</span>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
