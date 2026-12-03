"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH, panelRecipe } from "@/lib/motion";
import { DRAG_SLOP, LONG_PRESS_MS, capturePointer, isTapMove } from "@/lib/touch";

export interface MorphingTabsItem {
  /** 唯一标识，用在 value 和顺序里 */
  id: string;
  /** 标签上的文字，也用在关闭按钮的名字里 */
  label: string;
  /** 文字前的图标 */
  icon?: React.ReactNode;
  /** 选中这个标签时面板里的内容 */
  content: React.ReactNode;
  /** 不能选中，也不能挪动 */
  disabled?: boolean;
}

export interface MorphingTabsLabels {
  /** 标签轨道的读屏名称 */
  list: string;
  /** 关闭按钮的名字 */
  close: (label: string) => string;
  /** 挪动后的播报 */
  moved: (label: string, position: number, total: number) => string;
  /** 关闭后的播报 */
  closed: (label: string) => string;
}

const DEFAULT_LABELS: MorphingTabsLabels = {
  list: "标签",
  close: (label) => `关闭${label}`,
  moved: (label, position, total) => `${label}已移到第 ${position} 位，共 ${total} 个`,
  closed: (label) => `已关闭${label}`,
};

export interface MorphingTabsProps {
  /** 标签，每个有标识、文字和面板内容 */
  items: MorphingTabsItem[];
  /** 选中的标签，受控时传入；一个都不剩时是 null */
  value?: string | null;
  /** 非受控时一开始选中哪个。默认第一个可用的 */
  defaultValue?: string | null;
  /** 选中变化时调用，一个都不剩时参数是 null */
  onValueChange?: (id: string | null) => void;
  /** 拖动或键盘挪动结束后调用一次，参数是新的标识顺序 */
  onOrderChange?: (ids: string[]) => void;
  /** 传入后每个标签出现关闭按钮，Delete 与 Backspace 也能关闭 */
  onClose?: (id: string) => void;
  /** 界面文字与播报 */
  labels?: Partial<MorphingTabsLabels>;
  /** 合并到根元素 */
  className?: string;
  /** 合并到面板 */
  panelClassName?: string;
}

const RAIL_HEIGHT = 52;
const TAB_TOP = 8;
const TAB_RADIUS = 14;
const FILLET = 10;
const INSET = 22;
const GAP = 6;
const MIN_TAB = 124;
const MAX_TAB = 176;

const GLIDE = {
  stiffness: (SPRING_SMOOTH as { stiffness: number }).stiffness,
  damping: (SPRING_SMOOTH as { damping: number }).damping,
  mass: (SPRING_SMOOTH as { mass: number }).mass,
};

/** 选中标签和面板连成一块的形状：圆角顶部，底部两侧用内凹的圆角接到面板顶边 */
function joinedTabPath(left: number, width: number) {
  const top = TAB_TOP;
  const bottom = RAIL_HEIGHT;
  const right = left + width;
  const r = TAB_RADIUS;
  const f = FILLET;
  return [
    `M${left - f} ${bottom + 2}`,
    `V${bottom}`,
    `Q${left} ${bottom} ${left} ${bottom - f}`,
    `V${top + r}`,
    `Q${left} ${top} ${left + r} ${top}`,
    `H${right - r}`,
    `Q${right} ${top} ${right} ${top + r}`,
    `V${bottom - f}`,
    `Q${right} ${bottom} ${right + f} ${bottom}`,
    `V${bottom + 2}`,
    "Z",
  ].join(" ");
}


/** 面板换内容：按切换方向左右进出。离场读的是离场那一刻的方向，所以写成按 custom 取值的变体 */
function panelVariants(reduce: boolean): Variants {
  const pick = (direction: number) => panelRecipe(reduce, "x", direction < 0 ? -1 : 1);
  return {
    enter: (direction: number) => pick(direction).initial,
    rest: (direction: number) => pick(direction).animate,
    leave: (direction: number) => pick(direction).exit,
  } as Variants;
}

const IGNORE_POSITION = () => undefined;

function moveId(order: string[], from: number, to: number) {
  const next = order.slice();
  const [id] = next.splice(from, 1);
  if (id !== undefined) next.splice(to, 0, id);
  return next;
}

function sameOrder(a: string[], b: string[]) {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

function Surface({ left, width }: { left: MotionValue<number>; width: number }) {
  const d = useTransform(left, (value) => joinedTabPath(value, width));
  return <motion.path d={d} fill="currentColor" />;
}

interface TabSlotProps {
  slotLeft: number;
  width: number;
  dragging: boolean;
  dragLeft: MotionValue<number>;
  reduce: boolean;
  register: (id: string, value: MotionValue<number> | null) => void;
  id: string;
  children: React.ReactNode;
  className?: string;
}

/** 每个标签的位置：平时弹簧到自己的槽位，被拖时直接跟手 */
function TabSlot({ slotLeft, width, dragging, dragLeft, reduce, register, id, children, className }: TabSlotProps) {
  const target = useMotionValue(slotLeft);
  const position = useSpring(target, GLIDE);
  const wasDragging = React.useRef(false);
  const lastWidth = React.useRef(width);

  React.useLayoutEffect(() => {
    // 松手时从手指所在处弹回槽位；宽度变了直接对齐，不播
    if (wasDragging.current && !dragging) position.jump(dragLeft.get());
    wasDragging.current = dragging;
    target.set(slotLeft);
    if (reduce || lastWidth.current !== width) position.jump(slotLeft);
    lastWidth.current = width;
  }, [dragLeft, dragging, position, reduce, slotLeft, target, width]);

  React.useLayoutEffect(() => {
    register(id, position);
    return () => register(id, null);
  }, [id, position, register]);

  const x = dragging ? dragLeft : position;
  return (
    <motion.div style={{ x, width, zIndex: dragging ? 3 : 2 }} className={cn("absolute left-0", className)}>
      {children}
    </motion.div>
  );
}

/**
 * 连体标签页：浏览器式标签，选中的那个和下面的面板长成一块。能拖动或用 Alt 加方向键排序，能关闭。
 */
export function MorphingTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  onOrderChange,
  onClose,
  labels: labelsProp,
  className,
  panelClassName,
}: MorphingTabsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reduce = useReducedMotionConfig() ?? false;
  const uid = React.useId();
  const ids = React.useMemo(() => items.map((item) => item.id), [items]);
  const byId = React.useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  // 自己记一份顺序：外部不跟着改顺序也能排；外部增删时保留已有顺序，新的接到末尾
  const [order, setOrder] = React.useState(ids);
  const [syncedIds, setSyncedIds] = React.useState(ids);
  if (!sameOrder(syncedIds, ids)) {
    const known = new Set(ids);
    const kept = order.filter((id) => known.has(id));
    const keptSet = new Set(kept);
    setSyncedIds(ids);
    setOrder([...kept, ...ids.filter((id) => !keptSet.has(id))]);
  }
  const ordered = order.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });

  const [inner, setInner] = React.useState<string | null>(
    defaultValue !== undefined ? defaultValue : (items.find((item) => !item.disabled)?.id ?? null)
  );
  const requested = value !== undefined ? value : inner;
  const requestedItem = requested ? byId.get(requested) : undefined;
  const activeItem = requestedItem && !requestedItem.disabled ? requestedItem : (ordered.find((item) => !item.disabled) ?? null);
  const activeId = activeItem?.id ?? null;
  const activeIndex = activeId ? order.indexOf(activeId) : -1;

  const select = React.useCallback(
    (id: string | null) => {
      if (value === undefined) setInner(id);
      onValueChange?.(id);
    },
    [onValueChange, value]
  );

  // 宽度：按可用宽度均分，夹在最小与最大之间；放不下时轨道横向滚动
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [available, setAvailable] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const measure = () => setAvailable(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const count = Math.max(1, order.length);
  const fitted = available ? Math.floor((available - INSET * 2 - GAP * (count - 1)) / count) : MAX_TAB;
  const tabWidth = Math.max(MIN_TAB, Math.min(MAX_TAB, fitted));
  const step = tabWidth + GAP;
  const trackWidth = INSET * 2 + order.length * step - (order.length ? GAP : 0);
  const slotOf = (index: number) => INSET + index * step;

  // 拖动
  const dragLeft = useMotionValue(0);
  const drag = React.useRef<{
    id: string;
    pointerId: number;
    originX: number;
    originY: number;
    from: number;
    to: number;
    moved: boolean;
    touchReady: boolean;
    holdTimer: number | null;
  } | null>(null);
  const [dragging, setDragging] = React.useState<{ id: string; from: number; to: number } | null>(null);
  const suppressClick = React.useRef(false);

  const visualIndex = (index: number) => {
    if (!dragging) return index;
    const { from, to } = dragging;
    if (index === from) return to;
    if (from < to && index > from && index <= to) return index - 1;
    if (from > to && index >= to && index < from) return index + 1;
    return index;
  };

  // 连体形状的位置
  const surfaceTarget = useMotionValue(slotOf(Math.max(0, activeIndex)));
  const surface = useSpring(surfaceTarget, GLIDE);
  const positions = React.useRef(new Map<string, MotionValue<number>>());
  const register = React.useCallback((id: string, motionValue: MotionValue<number> | null) => {
    if (motionValue) positions.current.set(id, motionValue);
    else positions.current.delete(id);
  }, []);
  const activeVisualSlot = activeIndex >= 0 ? slotOf(visualIndex(activeIndex)) : INSET;
  const draggingActive = dragging !== null && dragging.id === activeId;
  const lastWidth = React.useRef(tabWidth);

  React.useLayoutEffect(() => {
    if (draggingActive) return;
    surfaceTarget.set(activeVisualSlot);
    if (reduce || lastWidth.current !== tabWidth) surface.jump(activeVisualSlot);
    lastWidth.current = tabWidth;
  }, [activeVisualSlot, draggingActive, reduce, surface, surfaceTarget, tabWidth]);

  // 拖着选中标签时形状跟手
  React.useEffect(() => {
    if (!draggingActive) return;
    return dragLeft.on("change", (latest) => surface.jump(latest));
  }, [dragLeft, draggingActive, surface]);

  const [announcement, setAnnouncement] = React.useState("");
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = React.useRef<string | null>(null);

  React.useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    pendingFocus.current = null;
    tabRefs.current.get(id)?.focus();
  });

  // 选中的标签滚进可见区
  React.useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !scroller.clientWidth || activeIndex < 0 || trackWidth <= scroller.clientWidth) return;
    const left = activeIndex * step;
    const right = INSET * 2 + activeIndex * step + tabWidth;
    if (left < scroller.scrollLeft) scroller.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    else if (right > scroller.scrollLeft + scroller.clientWidth)
      scroller.scrollTo({ left: right - scroller.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }, [activeIndex, step, tabWidth, trackWidth, reduce]);

  const commitOrder = (next: string[], movedId: string) => {
    if (sameOrder(next, order)) return;
    setOrder(next);
    onOrderChange?.(next);
    const item = byId.get(movedId);
    if (item) setAnnouncement(labels.moved(item.label, next.indexOf(movedId) + 1, next.length));
  };

  const finishDrag = (cancelled: boolean) => {
    const session = drag.current;
    drag.current = null;
    if (!session) return;
    if (session.holdTimer !== null) window.clearTimeout(session.holdTimer);
    if (!session.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    setDragging(null);
    if (!cancelled) commitOrder(moveId(order, session.from, session.to), session.id);
  };

  const beginDrag = (session: NonNullable<typeof drag.current>) => {
    session.moved = true;
    dragLeft.set(slotOf(session.from));
    setDragging({ id: session.id, from: session.from, to: session.from });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>, item: MorphingTabsItem, index: number) => {
    if (item.disabled || event.button !== 0 || order.length < 2) return;
    const session = {
      id: item.id,
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      from: index,
      to: index,
      moved: false,
      touchReady: event.pointerType !== "touch",
      holdTimer: null as number | null,
    };
    // 触屏要先按住一会儿才进入拖动，免得和横向滚动抢手势
    if (event.pointerType === "touch") {
      session.holdTimer = window.setTimeout(() => {
        session.touchReady = true;
        session.holdTimer = null;
        if (drag.current === session) beginDrag(session);
      }, LONG_PRESS_MS);
    }
    drag.current = session;
    capturePointer(event.currentTarget, event.pointerId, true);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const session = drag.current;
    if (!session || session.pointerId !== event.pointerId) return;
    const dx = event.clientX - session.originX;
    if (!session.moved) {
      if (!session.touchReady) {
        // 长按还没到就动了：这是在滑页面，放手不管
        if (!isTapMove(dx, event.clientY - session.originY, DRAG_SLOP)) finishDrag(true);
        return;
      }
      if (Math.abs(dx) < DRAG_SLOP) return;
      beginDrag(session);
    }
    const maxLeft = slotOf(order.length - 1);
    const left = Math.min(maxLeft + step * 0.25, Math.max(INSET - step * 0.25, slotOf(session.from) + dx));
    dragLeft.set(left);
    const to = Math.max(0, Math.min(order.length - 1, Math.round((left - INSET) / step)));
    if (to !== session.to) {
      session.to = to;
      setDragging({ id: session.id, from: session.from, to });
    }
  };

  // 触屏拖动开始后拦住页面滚动
  const railRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const block = (event: TouchEvent) => {
      if (drag.current?.moved) event.preventDefault();
    };
    rail.addEventListener("touchmove", block, { passive: false });
    return () => rail.removeEventListener("touchmove", block);
  }, []);

  const closeTab = (item: MorphingTabsItem, viaKeyboard: boolean) => {
    if (!onClose) return;
    const index = order.indexOf(item.id);
    if (item.id === activeId) {
      const rest = ordered.filter((other) => other.id !== item.id && !other.disabled);
      const neighbor =
        ordered.slice(index + 1).find((other) => !other.disabled) ??
        ordered
          .slice(0, index)
          .reverse()
          .find((other) => !other.disabled) ??
        null;
      select(rest.length ? (neighbor?.id ?? null) : null);
      if (viaKeyboard && neighbor) pendingFocus.current = neighbor.id;
    } else if (viaKeyboard && activeId) {
      pendingFocus.current = activeId;
    }
    setAnnouncement(labels.closed(item.label));
    onClose(item.id);
  };

  const enabledIndexes = ordered.flatMap((item, index) => (item.disabled ? [] : [index]));

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, item: MorphingTabsItem, index: number) => {
    const { key } = event;
    if ((key === "ArrowLeft" || key === "ArrowRight") && event.altKey) {
      event.preventDefault();
      if (item.disabled) return;
      const to = Math.max(0, Math.min(order.length - 1, index + (key === "ArrowLeft" ? -1 : 1)));
      if (to === index) return;
      commitOrder(moveId(order, index, to), item.id);
      pendingFocus.current = item.id;
      return;
    }
    let targetIndex: number | undefined;
    const position = enabledIndexes.indexOf(index);
    if (key === "ArrowLeft") targetIndex = enabledIndexes[(position - 1 + enabledIndexes.length) % enabledIndexes.length];
    else if (key === "ArrowRight") targetIndex = enabledIndexes[(position + 1) % enabledIndexes.length];
    else if (key === "Home") targetIndex = enabledIndexes[0];
    else if (key === "End") targetIndex = enabledIndexes[enabledIndexes.length - 1];
    else if ((key === "Delete" || key === "Backspace") && onClose) {
      event.preventDefault();
      closeTab(item, true);
      return;
    }
    if (targetIndex === undefined) return;
    event.preventDefault();
    const target = ordered[targetIndex];
    if (!target) return;
    select(target.id);
    tabRefs.current.get(target.id)?.focus();
  };

  // 面板内容从切换方向进来
  const previousIndex = React.useRef(activeIndex);
  const direction = activeIndex >= previousIndex.current ? 1 : -1;
  React.useEffect(() => {
    previousIndex.current = activeIndex;
  }, [activeIndex]);

  const panelId = `${uid}-panel`;
  const tabId = (id: string) => `${uid}-tab-${id.replace(/[^\w-]/g, "-")}`;

  return (
    <div className={cn("w-full min-w-0 rounded-panel bg-well p-1.5", className)}>
      <div ref={scrollerRef} className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div ref={railRef} className="relative" style={{ width: Math.max(trackWidth, available), height: RAIL_HEIGHT }}>
          {activeId && order.length ? (
            <svg
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute left-0 top-0 text-surface"
              width={Math.max(trackWidth, available)}
              height={RAIL_HEIGHT + 2}
              style={{ zIndex: draggingActive ? 3 : 1 }}
            >
              <Surface left={surface} width={tabWidth} />
            </svg>
          ) : null}
          <div role="tablist" aria-label={labels.list} aria-orientation="horizontal" className="absolute inset-0">
            {ordered.map((item, index) => {
              const selected = item.id === activeId;
              const isDragged = dragging?.id === item.id;
              return (
                <TabSlot
                  key={item.id}
                  id={item.id}
                  slotLeft={slotOf(visualIndex(index))}
                  width={tabWidth}
                  dragging={isDragged}
                  dragLeft={dragLeft}
                  reduce={reduce}
                  register={register}
                  className="top-0 h-full"
                >
                  <button
                    ref={(node) => {
                      if (node) tabRefs.current.set(item.id, node);
                      else tabRefs.current.delete(item.id);
                    }}
                    id={tabId(item.id)}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={selected ? panelId : undefined}
                    aria-disabled={item.disabled || undefined}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      if (suppressClick.current || item.disabled) return;
                      select(item.id);
                    }}
                    onKeyDown={(event) => onKeyDown(event, item, index)}
                    onPointerDown={(event) => onPointerDown(event, item, index)}
                    onPointerMove={onPointerMove}
                    onPointerUp={() => finishDrag(false)}
                    onPointerCancel={() => finishDrag(true)}
                    onLostPointerCapture={() => finishDrag(false)}
                    className={cn(
                      "absolute inset-x-0 bottom-0 flex items-center gap-2 rounded-t-[14px] pl-3.5 text-left text-xs font-medium outline-none transition-colors select-none",
                      "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                      onClose ? "pr-9" : "pr-3.5",
                      selected ? "text-fg" : "text-fg-muted hover:text-fg",
                      item.disabled && "cursor-not-allowed opacity-45",
                      isDragged ? "cursor-grabbing" : "cursor-pointer"
                    )}
                    style={{ top: TAB_TOP, touchAction: "manipulation" }}
                  >
                    {item.icon ? (
                      <span aria-hidden="true" className="shrink-0 [&_svg]:size-3.5">
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="truncate">{item.label}</span>
                  </button>
                </TabSlot>
              );
            })}
          </div>
          {onClose
            ? ordered.map((item, index) => (
                <TabSlot
                  key={`close-${item.id}`}
                  id={`close-${item.id}`}
                  slotLeft={slotOf(visualIndex(index))}
                  width={tabWidth}
                  dragging={dragging?.id === item.id}
                  dragLeft={dragLeft}
                  reduce={reduce}
                  register={IGNORE_POSITION}
                  className="pointer-events-none top-0 h-full"
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={labels.close(item.label)}
                    disabled={item.disabled}
                    onClick={() => closeTab(item, false)}
                    className="pointer-events-auto absolute right-2 grid size-6 -translate-y-1/2 place-items-center rounded-pill text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg disabled:hidden"
                    style={{ top: TAB_TOP + (RAIL_HEIGHT - TAB_TOP) / 2, zIndex: 4 }}
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </TabSlot>
              ))
            : null}
        </div>
      </div>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeId ? tabId(activeId) : undefined}
        tabIndex={0}
        className={cn(
          "relative overflow-hidden rounded-[12px] bg-surface outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
          panelClassName
        )}
      >
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          {activeItem ? (
            <motion.div
              key={activeItem.id}
              custom={direction}
              variants={panelVariants(reduce)}
              initial="enter"
              animate="rest"
              exit="leave"
            >
              {activeItem.content}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
