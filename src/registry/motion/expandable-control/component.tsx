"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig, type Variants } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_MORPH, SPRING_SWAP } from "@/lib/motion";

const REVEAL: Variants = {
  hidden: { opacity: 0, filter: "blur(4px)" },
  shown: { opacity: 1, filter: "blur(0px)" },
};

const REVEAL_REDUCED: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1 },
};

function useExpanded(expanded: boolean | undefined, defaultExpanded: boolean, onExpandedChange?: (next: boolean) => void) {
  const [inner, setInner] = React.useState(defaultExpanded);
  const current = expanded ?? inner;
  const set = React.useCallback(
    (next: boolean) => {
      if (expanded === undefined) setInner(next);
      onExpandedChange?.(next);
    },
    [expanded, onExpandedChange]
  );
  return [current, set] as const;
}

export interface ExpandableControlProps {
  /** 形态：button 是图标按钮伸出文字，chip 是标签伸出尾部操作。默认 button */
  variant?: "button" | "chip";
  /** 按钮形态伸出的文字说明，或标签形态的标签文字；是字符串时也作读屏名称 */
  label: React.ReactNode;
  /** 按钮形态一直显示的图标 */
  icon?: React.ReactNode;
  /** 文字不是字符串时，用它作按钮形态的读屏名称 */
  "aria-label"?: string;
  /** 按钮形态点外面或按 Escape 时收起。默认 true */
  dismissible?: boolean;
  /** 标签形态尾部操作的图标 */
  actionIcon?: React.ReactNode;
  /** 标签形态尾部操作的读屏名称，如「移除动效」。标签形态必填 */
  actionLabel?: string;
  /** 按下尾部操作时调用 */
  onAction?: () => void;
  /** 尾部操作执行后收起，并把焦点还给标签。默认 true */
  collapseOnAction?: boolean;
  /** 尾部操作执行后播报的话。不填就不播报 */
  actionAnnouncement?: string;
  /** 是否展开，受控时传入 */
  expanded?: boolean;
  /** 非受控时一开始是否展开。默认 false */
  defaultExpanded?: boolean;
  /** 展开或收起时调用 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 整个控件不可用 */
  disabled?: boolean;
  /** 合并到外框 */
  className?: string;
}

/**
 * 展开控件：图标按钮点开伸出文字，或标签点开露出尾部操作。外框始终是同一块，宽度跟着弹簧走。
 */
export function ExpandableControl(props: ExpandableControlProps) {
  return props.variant === "chip" ? <ExpandableChip {...props} /> : <ExpandableButton {...props} />;
}

function ExpandableButton({
  icon,
  label,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  disabled,
  dismissible = true,
  className,
  "aria-label": ariaLabel,
}: ExpandableControlProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [open, setOpen] = useExpanded(expanded, defaultExpanded, onExpandedChange);
  const rootRef = React.useRef<HTMLButtonElement>(null);
  const transition = reduce ? { duration: 0 } : SPRING_MORPH;

  React.useEffect(() => {
    if (!open || !dismissible) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [dismissible, open, setOpen]);

  return (
    <motion.button
      ref={rootRef}
      type="button"
      layout
      disabled={disabled}
      aria-expanded={open}
      aria-label={ariaLabel ?? (typeof label === "string" ? label : undefined)}
      transition={{ ...SPRING_SWAP, layout: transition }}
      whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
      style={{ borderRadius: 9999 }}
      onClick={() => setOpen(!open)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && dismissible) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
      className={cn(
        "inline-flex h-11 min-w-11 items-center overflow-hidden border border-line-strong bg-surface p-1 text-sm font-medium text-fg outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45",
        className
      )}
    >
      <motion.span layout="position" transition={transition} aria-hidden="true" className="grid size-[34px] shrink-0 place-items-center [&_svg]:size-4">
        {icon}
      </motion.span>
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.span
            key="label"
            aria-hidden="true"
            layout="position"
            variants={reduce ? REVEAL_REDUCED : REVEAL}
            initial="hidden"
            animate="shown"
            exit="hidden"
            transition={reduce ? { duration: 0.12 } : transition}
            className="whitespace-nowrap pr-3.5 pl-0.5"
          >
            {label}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}

function ExpandableChip({
  label,
  actionIcon,
  actionLabel,
  onAction,
  collapseOnAction = true,
  actionAnnouncement,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  disabled,
  className,
}: ExpandableControlProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [open, setOpen] = useExpanded(expanded, defaultExpanded, onExpandedChange);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const actionId = React.useId();
  const [message, setMessage] = React.useState("");
  const transition = reduce ? { duration: 0 } : SPRING_MORPH;

  const runAction = () => {
    onAction?.();
    if (actionAnnouncement) setMessage(actionAnnouncement);
    if (collapseOnAction) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <>
      <div
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
          }
        }}
        className={cn(
          "inline-flex h-control-md items-center overflow-hidden rounded-pill border border-line-strong bg-surface text-xs text-fg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-canvas",
          disabled && "opacity-45",
          className
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-controls={actionId}
          onClick={() => setOpen(!open)}
          className={cn(
            "h-full whitespace-nowrap pl-3.5 font-medium outline-none disabled:cursor-not-allowed",
            open ? "pr-1" : "pr-3.5"
          )}
        >
          {label}
        </button>
        {/* 尾部宽度由弹簧推着走，外框随内容自然变宽，不做缩放补偿 */}
        <motion.span
          initial={false}
          animate={
            reduce
              ? { opacity: open ? 1 : 0, width: open ? 32 : 0 }
              : { opacity: open ? 1 : 0, filter: open ? "blur(0px)" : "blur(4px)", width: open ? 32 : 0 }
          }
          transition={reduce ? { duration: 0, opacity: { duration: 0.12 } } : transition}
          aria-hidden={!open}
          className="inline-flex h-full shrink-0 items-center overflow-hidden"
        >
          <motion.button
            id={actionId}
            type="button"
            aria-label={actionLabel ?? (typeof label === "string" ? `移除${label}` : undefined)}
            disabled={disabled || !open}
            tabIndex={open ? undefined : -1}
            onClick={runAction}
            whileTap={reduce || disabled ? undefined : { scale: 0.9 }}
            className="grid size-7 shrink-0 place-items-center rounded-pill text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg disabled:pointer-events-none [&_svg]:size-3.5"
          >
            <span aria-hidden="true">{actionIcon}</span>
          </motion.button>
        </motion.span>
      </div>
      {actionAnnouncement ? (
        <span role="status" aria-live="polite" className="sr-only">
          {message}
        </span>
      ) : null}
    </>
  );
}
