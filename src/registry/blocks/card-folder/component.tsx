"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from "motion/react";
import { Check, Copy, Eye, EyeOff, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  PRESS_SCALE,
  PRESS_SCALE_SMALL,
  SPRING_SETTLE,
  SPRING_SMOOTH,
  rollRecipe,
  staggerDelay,
  swapIconRecipe,
} from "@/lib/motion";
import { isFinePointer, useDragGate, useTapGuard } from "@/lib/touch";

export interface CardFolderProps {
  /** 卡名，写在卡套正面，也用于读屏名称 */
  title: string;
  /** 完整卡号，非数字会被去掉；默认只显示尾号 */
  cardNumber: string;
  /** 有效期，例如「08/29」 */
  expiry: string;
  /** 安全码，显示卡号前一直遮住 */
  cvv: string;
  /** 自定义卡面；不传时用默认的渐变卡面 */
  card?: React.ReactNode;
  /** 卡片是否抽出；不传时由组件自己管 */
  open?: boolean;
  /** 初始是否抽出 */
  defaultOpen?: boolean;
  /** 抽出或收回时调用 */
  onOpenChange?: (open: boolean) => void;
  /** 卡号是否完整显示；不传时由组件自己管 */
  detailsVisible?: boolean;
  /** 初始是否显示卡号 */
  defaultDetailsVisible?: boolean;
  /** 显示或隐藏卡号时调用 */
  onDetailsVisibleChange?: (visible: boolean) => void;
  /** 更多按钮的回调；不传时不显示这个按钮 */
  onAction?: () => void;
  /** 更多按钮的名称 */
  actionLabel?: string;
  /** 禁用抽出、显示卡号和更多按钮 */
  disabled?: boolean;
  className?: string;
}

/* 抽出后卡片底边仍压在变扁的卡套上沿，读起来是从袋口抬出来 */
const LIFT = 40;
const DRAG_OPEN = 48;

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = React.useState(initial);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [current, set] as const;
}

/** 一串字符逐位上卷；内容变了的位才动 */
function RollingText({ text, reduce, className }: { text: string; reduce: boolean; className?: string }) {
  const chars = Array.from(text);
  return (
    <span aria-hidden className={cn("inline-flex whitespace-pre", className)}>
      {chars.map((char, index) => {
        const recipe = rollRecipe(reduce);
        const delay = reduce ? 0 : staggerDelay(index, chars.length, 0.02, 0.3);
        return (
          <span key={index} className="relative inline-flex overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={char}
                initial={recipe.initial}
                animate={{ ...recipe.animate, transition: { ...(recipe.animate.transition as object), delay } }}
                exit={recipe.exit}
                className="inline-block"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

function groupDigits(digits: string) {
  return digits.replace(/(.{4})(?=.)/g, "$1 ");
}

/**
 * 卡套：一张支付卡插在缝线卡套里，按下或往上拖就抽出，再按眼睛看完整卡号。
 */
export function CardFolder({
  title,
  cardNumber,
  expiry,
  cvv,
  card,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  detailsVisible: detailsProp,
  defaultDetailsVisible = false,
  onDetailsVisibleChange,
  onAction,
  actionLabel,
  disabled = false,
  className,
}: CardFolderProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [details, setDetails] = useControllable(detailsProp, defaultDetailsVisible, onDetailsVisibleChange);
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const [hoverPeek, setHoverPeek] = React.useState(false);

  const digits = cardNumber.replace(/\D/g, "");
  const lastFour = digits.slice(-4);
  const masked = groupDigits("•".repeat(Math.max(0, digits.length - 4)) + lastFour);
  const full = groupDigits(digits);

  /* ---------- 抽出：卡片位移用运动值，拖动时直接跟手 ---------- */

  const lift = useMotionValue(open ? -LIFT : 0);
  const pocketScale = useTransform(lift, [0, -LIFT], [1, 0.58]);
  const pocketText = useTransform(lift, [0, -LIFT * 0.5], [1, 0]);
  const cardScale = useTransform(lift, [0, -LIFT], [1, 1.04]);
  const dragging = React.useRef(false);

  React.useEffect(() => {
    if (dragging.current) return;
    const target = open ? -LIFT : hoverPeek ? -14 : 0;
    if (reduce) {
      lift.set(open ? -LIFT : 0);
      return;
    }
    const controls = animate(lift, target, SPRING_SMOOTH);
    return () => controls.stop();
  }, [open, hoverPeek, reduce, lift]);

  // 收起时卡号一起收
  React.useEffect(() => {
    if (!open && details && detailsProp === undefined) setDetails(false);
  }, [open, details, detailsProp, setDetails]);

  const toggleOpen = () => {
    if (disabled) return;
    setHoverPeek(false);
    setOpen(!open);
  };

  const pocketRef = React.useRef<HTMLButtonElement>(null);
  // 触屏上按住再拖，竖滑照常滚动页面
  const gate = useDragGate(pocketRef, "hold");
  const tapGuard = useTapGuard();
  const drag = React.useRef<{ y: number; base: number } | null>(null);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button !== 0) return;
    gate.down(event, (origin) => {
      drag.current = { y: origin.clientY, base: lift.get() };
    });
  };
  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!gate.move(event) || !drag.current) return;
    const dy = event.clientY - drag.current.y;
    if (Math.abs(dy) < 4) return;
    dragging.current = true;
    tapGuard.markDragged();
    const next = Math.min(0, Math.max(-LIFT - 16, drag.current.base + dy));
    if (!reduce) lift.set(next);
  };
  const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    const result = gate.up(event);
    const start = drag.current;
    drag.current = null;
    if (!dragging.current || !result.dragged || !start) {
      dragging.current = false;
      return;
    }
    dragging.current = false;
    const moved = event.clientY - start.y;
    const nextOpen = open ? moved < DRAG_OPEN : moved < -DRAG_OPEN;
    if (nextOpen !== open) setOpen(nextOpen);
    else animate(lift, nextOpen ? -LIFT : 0, SPRING_SETTLE);
  };

  const toggleDetails = () => {
    if (disabled) return;
    const next = !details;
    if (next && !open) setOpen(true);
    setDetails(next);
    setAnnouncement(next ? "卡号已显示" : "卡号已隐藏");
  };

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(digits);
    } catch {
      /* 剪贴板不可用时只给视觉反馈 */
    }
    setCopied(true);
    setAnnouncement("卡号已复制");
  };
  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const pocketLabel = `${open ? "收回" : "抽出"} ${title}，尾号 ${lastFour}，有效期至 ${expiry}`;
  const iconRecipe = swapIconRecipe(reduce);

  return (
    <div data-slot="card-folder" data-state={open ? "open" : "closed"} className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative h-[340px] w-[320px] max-w-full">
        {/* 卡套背面 */}
        <motion.div
          aria-hidden
          style={reduce ? undefined : { scaleY: pocketScale }}
          className="absolute inset-x-0 bottom-0 h-[150px] origin-bottom rounded-[22px] bg-well"
        />

        {/* 卡片：收在袋里时对读屏隐藏 */}
        <motion.div
          aria-hidden={!open}
          inert={!open}
          style={reduce ? undefined : { y: lift, scale: cardScale }}
          animate={reduce ? { opacity: open ? 1 : 0.85 } : undefined}
          transition={FADE_REDUCED_IN}
          className="absolute inset-x-3 bottom-[24px] h-[180px]"
        >
          {card ?? (
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] bg-[linear-gradient(135deg,var(--chart-1),var(--chart-3))] p-5 text-fg-inverse shadow-panel">
              <div aria-hidden className="absolute -right-10 -top-12 size-40 rounded-full bg-surface/15" />
              <div className="relative flex items-center justify-between text-sm font-medium">
                <span>{title}</span>
                <span className="font-mono text-xs opacity-80">虚拟卡</span>
              </div>
              <div className="relative">
                <span className="sr-only">{details ? `卡号 ${full}` : `尾号 ${lastFour}`}</span>
                <RollingText text={details ? full : masked} reduce={reduce} className="font-mono text-lg tracking-wider tabular-nums" />
                <div className="mt-2 flex gap-6 font-mono text-xs opacity-90">
                  <span>
                    <span className="mr-1.5 opacity-70">有效期</span>
                    {expiry}
                  </span>
                  <span>
                    <span className="mr-1.5 opacity-70">安全码</span>
                    <span className="sr-only">{details ? cvv : "已遮住"}</span>
                    <RollingText text={details ? cvv : "•".repeat(cvv.length)} reduce={reduce} />
                  </span>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* 卡套正面：整个是按钮 */}
        <motion.button
          ref={pocketRef}
          type="button"
          aria-expanded={open}
          aria-label={pocketLabel}
          disabled={disabled}
          onClick={toggleOpen}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerEnter={() => !open && !reduce && isFinePointer() && setHoverPeek(true)}
          onPointerLeave={() => setHoverPeek(false)}
          {...tapGuard.handlers}
          whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE }}
          style={reduce ? undefined : { scaleY: pocketScale }}
          animate={reduce ? { opacity: open ? 0 : 1 } : undefined}
          transition={reduce ? FADE_REDUCED_IN : EASE_OUT}
          className={cn(
            "absolute inset-x-0 bottom-0 flex h-[132px] origin-bottom touch-manipulation flex-col justify-end rounded-[22px] border border-line bg-surface p-[7px] text-left shadow-panel outline-none",
            "focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-60",
            reduce && open && "pointer-events-none"
          )}
        >
          <span className="flex h-full w-full flex-col justify-end rounded-[16px] border border-dashed border-line-strong px-4 pb-3">
            <motion.span style={reduce ? undefined : { opacity: pocketText }} className="flex items-end justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-fg">{title}</span>
                <span className="block font-mono text-xs tabular-nums text-fg-muted">•••• {lastFour}</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-fg-muted">{expiry}</span>
            </motion.span>
          </span>
        </motion.button>
      </div>

      {/* 操作 */}
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          aria-pressed={details}
          aria-label={details ? "隐藏卡号" : "显示卡号"}
          disabled={disabled}
          onClick={toggleDetails}
          whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
          className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-50"
        >
          <span className="relative flex size-4">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={details ? "off" : "on"} {...iconRecipe} className="flex">
                {details ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </span>
          <span aria-hidden>{details ? "隐藏" : "卡号"}</span>
        </motion.button>

        <AnimatePresence initial={false}>
          {details && (
            <motion.button
              key="copy"
              type="button"
              aria-label={copied ? "已复制卡号" : "复制卡号"}
              onClick={copy}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
              animate={{ opacity: 1, scale: 1, transition: reduce ? FADE_REDUCED_IN : SPRING_SMOOTH }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.8, transition: EASE_LEAVE }}
              whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
              className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={copied ? "done" : "copy"} {...iconRecipe} className="flex">
                  {copied ? <Check className="size-4 text-success" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          )}
        </AnimatePresence>

        {onAction && (
          <motion.button
            type="button"
            aria-label={actionLabel ?? `${title}的更多操作`}
            disabled={disabled}
            onClick={onAction}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
            className="flex size-9 items-center justify-center rounded-full border border-line bg-surface text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-50"
          >
            <MoreHorizontal className="size-4" aria-hidden />
          </motion.button>
        )}
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
