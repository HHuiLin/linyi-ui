"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Ellipsis, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_MORPH, SPRING_SWAP } from "@/lib/motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/ui/tooltip/component";

export interface OverflowActionItem {
  /** 唯一标识 */
  id: string;
  /** 按钮上的文字 */
  label: React.ReactNode;
  /** 文字前的图标 */
  icon?: React.ReactNode;
  /** 只显示图标，文字改作提示和读屏名称 */
  iconOnly?: boolean;
  /** 按下时调用，先于整条的 onAction */
  onClick?: () => void;
  /** 变灰且不能按 */
  disabled?: boolean;
  /** 文字不是字符串时的读屏名称 */
  ariaLabel?: string;
}

export interface OverflowActionsProps {
  /** 一直显示的操作 */
  primaryActions: OverflowActionItem[];
  /** 点「更多」才展开的操作 */
  overflowActions: OverflowActionItem[];
  /** 是否展开，受控时传入 */
  expanded?: boolean;
  /** 非受控时一开始是否展开。默认 false */
  defaultExpanded?: boolean;
  /** 展开或收起时调用 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 任一操作按下后调用 */
  onAction?: (item: OverflowActionItem) => void;
  /** 按下任一操作后收起。默认 false */
  collapseOnAction?: boolean;
  /** 按容器宽度把放不下的常驻操作从末尾挪进「更多」。默认 false */
  autoCollapse?: boolean;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 收起时开关的名字。默认「显示更多操作」 */
  openLabel?: string;
  /** 展开时开关的名字。默认「收起更多操作」 */
  closeLabel?: string;
  /** 整组操作的读屏名称。默认「操作」 */
  "aria-label"?: string;
  /** 合并到根元素 */
  className?: string;
}

const SIZE = {
  sm: { track: "gap-0.5 p-0.5", action: "h-control-sm gap-1.5 px-3 text-xs", icon: "size-control-sm", svg: "[&_svg]:size-3.5" },
  md: { track: "gap-1 p-1", action: "h-control-md gap-2 px-3.5 text-xs", icon: "size-control-md", svg: "[&_svg]:size-4" },
} as const;

function nameOf(item: OverflowActionItem) {
  return item.ariaLabel ?? (typeof item.label === "string" ? item.label : undefined);
}

/**
 * 更多操作栏：常用操作一直在，其余的点「更多」在同一条轨道里展开。
 * 开了 autoCollapse 后，容器变窄时常驻操作从末尾挪进「更多」。
 */
export function OverflowActions({
  primaryActions,
  overflowActions,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  onAction,
  collapseOnAction = false,
  autoCollapse = false,
  size = "md",
  openLabel = "显示更多操作",
  closeLabel = "收起更多操作",
  "aria-label": ariaLabel = "操作",
  className,
}: OverflowActionsProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [inner, setInner] = React.useState(defaultExpanded);
  const open = expanded ?? inner;
  const setOpen = (next: boolean) => {
    if (expanded === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  const groupId = React.useId();
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const sizes = SIZE[size];

  // 按宽度决定有几个常驻操作留在外面
  const rootRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = React.useState(primaryActions.length);
  React.useLayoutEffect(() => {
    if (!autoCollapse) {
      setVisibleCount(primaryActions.length);
      return;
    }
    const root = rootRef.current;
    const ruler = measureRef.current;
    if (!root || !ruler) return;
    const fit = () => {
      const widths = Array.from(ruler.children, (child) => (child as HTMLElement).offsetWidth);
      const toggle = widths.pop() ?? 0;
      const gap = size === "sm" ? 2 : 4;
      const padding = size === "sm" ? 4 : 8;
      const available = root.clientWidth - padding - 2;
      let used = toggle;
      let count = 0;
      for (const width of widths) {
        if (used + gap + width > available) break;
        used += gap + width;
        count += 1;
      }
      setVisibleCount(count);
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    return () => observer.disconnect();
  }, [autoCollapse, primaryActions, size]);

  const shown = primaryActions.slice(0, visibleCount);
  const extra = [...primaryActions.slice(visibleCount), ...overflowActions];
  const press = (item: OverflowActionItem) => {
    item.onClick?.();
    onAction?.(item);
    if (collapseOnAction && open) {
      setOpen(false);
      toggleRef.current?.focus();
    }
  };

  const glide = reduce ? { duration: 0 } : SPRING_MORPH;
  const renderAction = (item: OverflowActionItem, kind: "primary" | "overflow") => {
    const name = nameOf(item);
    const button = (
      <button
        type="button"
        disabled={item.disabled}
        aria-label={item.iconOnly ? name : item.ariaLabel}
        onClick={() => press(item)}
        data-kind={kind}
        className={cn(
          "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-pill font-medium text-fg outline-none transition-[background-color,transform] hover:bg-surface-hover active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-45 motion-reduce:active:scale-100",
          item.iconOnly ? cn(sizes.icon, "p-0") : sizes.action,
          sizes.svg
        )}
      >
        {item.icon ? <span aria-hidden="true" className="inline-flex shrink-0">{item.icon}</span> : null}
        {item.iconOnly ? null : <span>{item.label}</span>}
      </button>
    );
    if (!item.iconOnly) return button;
    return (
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent side="top">{item.label}</TooltipContent>
      </Tooltip>
    );
  };

  return (
    <TooltipProvider delay={250}>
      <div ref={rootRef} className={cn("relative min-w-0", autoCollapse && "w-full", className)}>
        <div
          role="group"
          aria-label={ariaLabel}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.stopPropagation();
              setOpen(false);
              toggleRef.current?.focus();
            }
          }}
          className={cn("inline-flex max-w-full items-center rounded-pill border border-line bg-surface shadow-panel", sizes.track)}
        >
          {shown.map((item) => (
            <React.Fragment key={item.id}>{renderAction(item, "primary")}</React.Fragment>
          ))}
          <motion.div
            id={groupId}
            initial={false}
            animate={{ width: open ? "auto" : 0 }}
            transition={glide}
            className={cn("flex items-center overflow-hidden", sizes.track, "p-0")}
            aria-hidden={!open}
            inert={!open}
          >
            <AnimatePresence initial={false}>
              {open
                ? extra.map((item, index) => (
                    <motion.div
                      key={item.id}
                      className="shrink-0"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 10, scale: 0.94 }}
                      animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1, transition: { ...SPRING_SWAP, delay: index * 0.03 } }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.96, transition: { duration: 0.12 } }}
                    >
                      {renderAction(item, "overflow")}
                    </motion.div>
                  ))
                : null}
            </AnimatePresence>
          </motion.div>
          {extra.length ? (
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls={groupId}
              aria-label={open ? closeLabel : openLabel}
              onClick={() => setOpen(!open)}
              className={cn(
                "relative grid shrink-0 place-items-center rounded-pill text-fg-secondary outline-none transition-[background-color,transform] hover:bg-surface-hover hover:text-fg active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-accent motion-reduce:active:scale-100",
                sizes.icon,
                sizes.svg
              )}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={open ? "close" : "more"}
                  aria-hidden="true"
                  className="inline-flex"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -45, scale: 0.6 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, rotate: 0, scale: 1, transition: SPRING_SWAP }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 45, scale: 0.6, transition: { duration: 0.12 } }}
                >
                  {open ? <X /> : <Ellipsis />}
                </motion.span>
              </AnimatePresence>
            </button>
          ) : null}
        </div>
        {autoCollapse ? (
          <div ref={measureRef} aria-hidden="true" inert className="pointer-events-none invisible absolute left-0 top-0 flex whitespace-nowrap">
            {primaryActions.map((item) => (
              <span
                key={item.id}
                className={cn(
                  "inline-flex items-center justify-center font-medium",
                  item.iconOnly ? sizes.icon : sizes.action,
                  sizes.svg
                )}
              >
                {item.icon ? <span className="inline-flex">{item.icon}</span> : null}
                {item.iconOnly ? null : <span>{item.label}</span>}
              </span>
            ))}
            <span className={sizes.icon} />
          </div>
        ) : null}
      </div>
    </TooltipProvider>
  );
}
