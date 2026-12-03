"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig, useTransform, type MotionValue } from "motion/react";
import { Ellipsis } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT } from "@/lib/motion";

export type SwipeSide = "left" | "right";
export type SwipeActionTone = "neutral" | "accent" | "danger";

export interface SwipeAction {
  /** 行内唯一标识 */
  id: string;
  /** 按钮的读屏名称 */
  label: string;
  /** 圆形按钮里的图标 */
  icon: React.ReactNode;
  /** 语气。默认 neutral */
  tone?: SwipeActionTone;
  /** 变灰且不能按 */
  disabled?: boolean;
  /** 按下时调用，先于列表的 onAction */
  onClick?: (item: SwipeableListItem) => void;
}

export interface SwipeableListItem {
  /** 行的唯一标识，也用在 value 里 */
  id: string;
  /** 主标题；是字符串时也用来命名这一行的操作按钮 */
  title?: React.ReactNode;
  /** 标题下的次要文字 */
  description?: React.ReactNode;
  /** 行尾的小字，如时间 */
  meta?: React.ReactNode;
  /** 文字前的内容，如头像 */
  leading?: React.ReactNode;
  /** 自定义整行内容，替代默认排版 */
  content?: React.ReactNode;
  /** 往右滑时从左边露出的操作 */
  leftActions?: SwipeAction[];
  /** 往左滑时从右边露出的操作 */
  rightActions?: SwipeAction[];
  /** 变灰，不能滑，也没有操作按钮 */
  disabled?: boolean;
}

export interface SwipeableListValue {
  /** 打开的行 */
  id: string;
  /** 露出的是哪一侧 */
  side: SwipeSide;
}

export interface SwipeableListLabels {
  /** 每行操作按钮的名字 */
  actionsFor: (title: string) => string;
  /** 打开一侧后的播报 */
  shown: (count: number) => string;
}

const DEFAULT_LABELS: SwipeableListLabels = {
  actionsFor: (title) => `${title}的操作`,
  shown: (count) => `已显示 ${count} 个操作`,
};

export interface SwipeableListProps {
  /** 行，每行可带左右两侧的操作 */
  items: SwipeableListItem[];
  /** 打开的行和一侧，全部收起时是 null；受控时传入 */
  value?: SwipeableListValue | null;
  /** 非受控时一开始打开哪一行。默认 null */
  defaultValue?: SwipeableListValue | null;
  /** 行打开或收起时调用 */
  onValueChange?: (value: SwipeableListValue | null) => void;
  /** 任一操作按下时调用，带上行、操作和一侧 */
  onAction?: (payload: { item: SwipeableListItem; action: SwipeAction; side: SwipeSide }) => void;
  /** 每个操作按钮占的宽度，单位像素。默认 56 */
  actionWidth?: number;
  /** 操作执行后收起这一行。默认 true */
  closeOnAction?: boolean;
  /** 拉过头很多时，松手直接执行最外侧的操作。默认 false */
  fullSwipe?: boolean;
  /** 界面文字与播报 */
  labels?: Partial<SwipeableListLabels>;
  /** 合并到列表 */
  className?: string;
}

const TONE: Record<SwipeActionTone, string> = {
  neutral: "bg-well text-fg",
  accent: "bg-accent text-accent-fg",
  danger: "bg-danger text-accent-fg",
};

const SETTLE = { type: "spring" as const, stiffness: 520, damping: 44, mass: 0.6 };
const DIRECTION_LOCK = 8;
const OPEN_RATIO = 0.5;
const OPEN_VELOCITY = 600;
const CLOSE_VELOCITY = 300;
const FLING_MIN = 14;
const ARM_RATIO = 0.6;


/** 指针已经被浏览器取消时，捕获和释放会抛错，这里吞掉 */
function capture(element: Element, pointerId: number, on: boolean) {
  try {
    if (on) element.setPointerCapture?.(pointerId);
    else if (element.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // 没有活动指针时不处理
  }
}

function sideActions(item: SwipeableListItem, side: SwipeSide) {
  return (side === "left" ? item.leftActions : item.rightActions) ?? [];
}

interface RowProps {
  item: SwipeableListItem;
  open: SwipeSide | null;
  setOpen: (side: SwipeSide | null) => void;
  runAction: (action: SwipeAction, side: SwipeSide) => void;
  actionWidth: number;
  fullSwipe: boolean;
  reduce: boolean;
  labels: SwipeableListLabels;
}

function ActionRail({
  item,
  side,
  actions,
  x,
  open,
  armed,
  actionWidth,
  runAction,
}: {
  item: SwipeableListItem;
  side: SwipeSide;
  actions: SwipeAction[];
  x: MotionValue<number>;
  open: boolean;
  armed: boolean;
  actionWidth: number;
  runAction: (action: SwipeAction, side: SwipeSide) => void;
}) {
  const railWidth = actions.length * actionWidth;
  // 露出的宽度跟着卡面走；拉满时轨道铺到整行
  const reveal = useTransform(x, (value) => Math.max(0, side === "left" ? value : -value));
  const width = useTransform(reveal, (value) => Math.max(railWidth, value));
  return (
    <motion.div
      inert={!open}
      aria-hidden={!open}
      style={{ width }}
      className={cn("absolute inset-y-0 z-[1] flex items-stretch bg-well", side === "left" ? "left-0 flex-row" : "right-0 flex-row-reverse")}
    >
      {actions.map((action, index) => {
        const outermost = index === 0;
        return (
          <motion.div
            key={action.id}
            className="flex items-center justify-center"
            initial={false}
            animate={{ flexGrow: armed && outermost ? 1 : 0, width: armed && !outermost ? 0 : actionWidth, opacity: armed && !outermost ? 0 : 1 }}
            transition={SETTLE}
            style={{ flexBasis: actionWidth }}
          >
            <button
              type="button"
              aria-label={action.label}
              disabled={action.disabled}
              tabIndex={open ? undefined : -1}
              onClick={() => {
                action.onClick?.(item);
                runAction(action, side);
              }}
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-pill outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-45 motion-reduce:active:scale-100 [&_svg]:size-4",
                TONE[action.tone ?? "neutral"]
              )}
            >
              <span aria-hidden="true">{action.icon}</span>
            </button>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function SwipeRow({ item, open, setOpen, runAction, actionWidth, fullSwipe, reduce, labels }: RowProps) {
  const x = useMotionValue(0);
  const rowRef = React.useRef<HTMLLIElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const left = sideActions(item, "left");
  const right = sideActions(item, "right");
  const [armed, setArmed] = React.useState<SwipeSide | null>(null);
  const dragged = React.useRef(false);
  const settledBySwipe = React.useRef<SwipeSide | null | undefined>(undefined);
  const gesture = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: number;
    locked: "x" | "y" | null;
    samples: { t: number; x: number }[];
  } | null>(null);

  const widthOf = (side: SwipeSide) => sideActions(item, side).length * actionWidth;
  const targetOf = React.useCallback(
    (side: SwipeSide | null) => (side === "left" ? left.length * actionWidth : side === "right" ? -right.length * actionWidth : 0),
    [actionWidth, left.length, right.length]
  );

  const settle = React.useCallback(
    (target: number, velocity = 0) => {
      if (reduce) {
        x.jump(target);
        return;
      }
      animate(x, target, { ...SETTLE, velocity: Math.max(-1500, Math.min(1500, velocity)) });
    },
    [reduce, x]
  );

  // 外部改了打开状态（或别的行打开）时归位
  React.useEffect(() => {
    if (gesture.current?.locked === "x") return;
    // 松手时已经带着速度弹过去了，这里不再从零速度重来
    if (settledBySwipe.current === open) {
      settledBySwipe.current = undefined;
      return;
    }
    settledBySwipe.current = undefined;
    settle(targetOf(open));
  }, [open, settle, targetOf]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (item.disabled || event.button !== 0 || (!left.length && !right.length)) return;
    if ((event.target as HTMLElement).closest("button,a,input,textarea,select")) return;
    x.stop();
    dragged.current = false;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: x.get(),
      locked: null,
      samples: [{ t: event.timeStamp, x: event.clientX }],
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;
    if (!g.locked) {
      if (Math.abs(dx) < DIRECTION_LOCK && Math.abs(dy) < DIRECTION_LOCK) return;
      // 只接管明显横向的拖动，纵向交给页面滚动
      g.locked = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
      if (g.locked === "x") {
        dragged.current = true;
        capture(event.currentTarget, event.pointerId, true);
      }
    }
    if (g.locked !== "x") return;
    g.samples.push({ t: event.timeStamp, x: event.clientX });
    if (g.samples.length > 5) g.samples.shift();
    const rowWidth = rowRef.current?.offsetWidth ?? 320;
    let next = g.origin + dx;
    const side: SwipeSide | null = next > 0 ? "left" : next < 0 ? "right" : null;
    const limit = side ? widthOf(side) : 0;
    if (!side || limit === 0) next = next * 0.15;
    else if (Math.abs(next) > limit) {
      const over = Math.abs(next) - limit;
      // 拉过头加阻尼；开了拉到底执行时，允许拉到接近整行
      const extra = fullSwipe ? over * 0.85 : over * 0.3;
      next = Math.sign(next) * Math.min(limit + extra, fullSwipe ? rowWidth : limit + 48);
    }
    x.set(next);
    const nextArmed = fullSwipe && side && limit > 0 && Math.abs(next) > rowWidth * ARM_RATIO ? side : null;
    if (nextArmed !== armed) setArmed(nextArmed);
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.locked !== "x") return;
    const first = g.samples[0];
    const last = g.samples[g.samples.length - 1];
    const dt = first && last ? Math.max(1, last.t - first.t) : 1;
    const velocity = first && last ? ((last.x - first.x) / dt) * 1000 : 0;
    const position = x.get();
    if (armed) {
      const actions = sideActions(item, armed);
      const action = actions[0];
      setArmed(null);
      if (action && !action.disabled) {
        settle(0);
        action.onClick?.(item);
        runAction(action, armed);
        return;
      }
    }
    let side: SwipeSide | null = null;
    if (open) {
      const sign = open === "left" ? 1 : -1;
      const keep = Math.abs(position) > widthOf(open) * (1 - OPEN_RATIO) && velocity * sign > -CLOSE_VELOCITY;
      side = keep ? open : null;
    } else if (position > 0 && left.length) {
      side = position > widthOf("left") * OPEN_RATIO || (velocity > OPEN_VELOCITY && position > FLING_MIN) ? "left" : null;
    } else if (position < 0 && right.length) {
      side = -position > widthOf("right") * OPEN_RATIO || (velocity < -OPEN_VELOCITY && position < -FLING_MIN) ? "right" : null;
    }
    settle(targetOf(side), velocity);
    if (side !== open) {
      settledBySwipe.current = side;
      setOpen(side);
    }
    capture(event.currentTarget, event.pointerId, false);
  };

  const onToggleKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    let side: SwipeSide | null | undefined;
    if (event.key === "ArrowLeft" && right.length) side = "right";
    else if (event.key === "ArrowRight" && left.length) side = "left";
    else if (event.key === "Escape" && open) side = null;
    if (side === undefined) return;
    event.preventDefault();
    setOpen(side);
  };

  const title = typeof item.title === "string" ? item.title : item.id;

  return (
    <motion.li
      ref={rowRef}
      initial={false}
      exit={reduce ? { opacity: 0, transition: { duration: 0.1 } } : { opacity: 0, height: 0, transition: EASE_EXIT }}
      className="group/swipe relative overflow-hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(null);
          toggleRef.current?.focus();
        }
      }}
    >
      <div className="relative">
        <motion.div
          style={{ x, touchAction: "pan-y" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            if (open) setOpen(null);
          }}
          className={cn(
            "relative z-[2] flex min-h-14 items-center gap-3 bg-surface px-4 py-3 select-none",
            item.disabled && "opacity-45"
          )}
        >
          {item.content ?? (
            <>
              {item.leading ? <div className="shrink-0">{item.leading}</div> : null}
              <div className="min-w-0 flex-1">
                {item.title ? <div className="truncate text-sm font-medium text-fg">{item.title}</div> : null}
                {item.description ? <div className="mt-0.5 truncate text-xs text-fg-muted">{item.description}</div> : null}
              </div>
              {item.meta ? <div className="shrink-0 text-xs text-fg-muted">{item.meta}</div> : null}
            </>
          )}
          {!item.disabled && (left.length || right.length) ? (
            <button
              ref={toggleRef}
              type="button"
              aria-label={labels.actionsFor(title)}
              aria-expanded={open !== null}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(open ? null : right.length ? "right" : "left");
              }}
              onKeyDown={onToggleKey}
              className="grid size-8 shrink-0 place-items-center rounded-pill text-fg-muted opacity-0 outline-none transition-opacity hover:bg-surface-hover focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)]:group-hover/swipe:opacity-60"
            >
              <Ellipsis aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </motion.div>
        {/* 轨道在卡面之后，键盘从操作按钮往后 Tab 正好进到露出的操作 */}
        {left.length ? (
          <ActionRail item={item} side="left" actions={left} x={x} open={open === "left"} armed={armed === "left"} actionWidth={actionWidth} runAction={runAction} />
        ) : null}
        {right.length ? (
          <ActionRail item={item} side="right" actions={right} x={x} open={open === "right"} armed={armed === "right"} actionWidth={actionWidth} runAction={runAction} />
        ) : null}
      </div>
    </motion.li>
  );
}

/**
 * 滑动操作列表：一行往左或往右滑开露出操作，按距离或速度判断开合，同一时间只开一行。
 * 键盘聚焦到行时出现操作按钮，方向键像滑动一样打开对应一侧。
 */
export function SwipeableList({
  items,
  value,
  defaultValue = null,
  onValueChange,
  onAction,
  actionWidth = 56,
  closeOnAction = true,
  fullSwipe = false,
  labels: labelsProp,
  className,
}: SwipeableListProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduce = useReducedMotionConfig() ?? false;
  const [inner, setInner] = React.useState<SwipeableListValue | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const [message, setMessage] = React.useState("");
  const listRef = React.useRef<HTMLUListElement>(null);

  const change = React.useCallback(
    (next: SwipeableListValue | null) => {
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    },
    [onValueChange, value]
  );

  // 点列表外面收起；触屏上页面滚动时也收起
  React.useEffect(() => {
    if (!current) return;
    const onPointerDown = (event: PointerEvent) => {
      if (listRef.current && !listRef.current.contains(event.target as Node)) change(null);
    };
    const onScroll = () => change(null);
    document.addEventListener("pointerdown", onPointerDown);
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    if (coarse) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [change, current]);

  return (
    <>
      <ul ref={listRef} className={cn("m-0 list-none divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface p-0", className)}>
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const open = current?.id === item.id ? current.side : null;
            return (
              <SwipeRow
                key={item.id}
                item={item}
                open={open}
                setOpen={(side) => {
                  change(side ? { id: item.id, side } : null);
                  if (side) setMessage(labels.shown(sideActions(item, side).length));
                }}
                runAction={(action, side) => {
                  onAction?.({ item, action, side });
                  if (closeOnAction) change(null);
                }}
                actionWidth={actionWidth}
                fullSwipe={fullSwipe}
                reduce={reduce}
                labels={labels}
              />
            );
          })}
        </AnimatePresence>
      </ul>
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </>
  );
}
