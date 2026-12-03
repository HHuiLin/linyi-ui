"use client";

import * as React from "react";
import { GripVertical, Undo2 } from "lucide-react";
import { Reorder, useDragControls, useReducedMotionConfig, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";
import { useDragGate } from "@/lib/touch";

type MoveDirection = -1 | 1 | "first" | "last";

const DEFAULT_LABELS = {
  label: "可排序列表",
  instructions: "拖动手柄调整顺序。手柄聚焦后，用上下方向键移动，Home 和 End 移到两端。",
  moved: "{item}已移到第 {position} 位，共 {total} 位。",
  restored: "已恢复上一次的顺序。",
  reorder: "调整{item}的顺序",
  undo: "撤销排序",
};

export type SortableStackLabels = Partial<typeof DEFAULT_LABELS>;

type StackContextValue = {
  ids: string[];
  labels: Map<string, string>;
  label: string;
  disabled: boolean;
  instructionsId: string;
  itemClassName?: string;
  text: (key: keyof typeof DEFAULT_LABELS, values?: Record<string, string | number>) => string;
  canUndo: boolean;
  reorder: (ids: string[]) => void;
  move: (id: string, direction: MoveDirection) => void;
  undo: () => void;
  beginDrag: () => void;
  finishDrag: (id: string) => void;
};

const StackContext = React.createContext<StackContextValue | null>(null);
const ItemContext = React.createContext<{
  id: string;
  label: string;
  controls: ReturnType<typeof useDragControls>;
} | null>(null);

function useStack(part: string) {
  const context = React.useContext(StackContext);
  if (!context) throw new Error(`${part} 需要放在 SortableStack 里`);
  return context;
}

function fill(template: string, values?: Record<string, string | number>) {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

/** 给自定义按钮读取当前顺序、移动和撤销 */
export function useSortableStack() {
  const context = useStack("useSortableStack");
  return {
    ids: context.ids,
    disabled: context.disabled,
    canUndo: context.canUndo,
    moveItem: context.move,
    undo: context.undo,
  };
}

export interface SortableStackProps<T extends { id: string }> {
  /** 当前顺序。传入后由外部控制 */
  items?: T[];
  /** 未受控时的初始顺序 */
  defaultItems?: T[];
  /** 拖动、按键或撤销完成后给出新顺序 */
  onItemsChange?: (items: T[]) => void;
  /** 不写 children 时，用它画每一行的内容 */
  renderItem?: (item: T, index: number) => React.ReactNode;
  /** 行的名字，用于手柄标签和位置播报 */
  getItemLabel: (item: T) => string;
  /** 自己组合部件。函数会收到当前顺序 */
  children?: React.ReactNode | ((items: T[]) => React.ReactNode);
  /** 列表的可读名称 */
  label?: string;
  /** 关掉拖动、按键和撤销 */
  disabled?: boolean;
  /** 简便写法里是否放撤销按钮。默认显示 */
  showUndo?: boolean;
  className?: string;
  /** 加到每一行上的类名 */
  itemClassName?: string;
  /** 替换内置文案 */
  labels?: SortableStackLabels;
}

export function SortableStack<T extends { id: string }>({
  items: controlledItems,
  defaultItems = [],
  onItemsChange,
  renderItem,
  getItemLabel,
  children,
  label: labelProp,
  disabled = false,
  showUndo = true,
  className,
  itemClassName,
  labels,
}: SortableStackProps<T>) {
  const text = React.useCallback(
    (key: keyof typeof DEFAULT_LABELS, values?: Record<string, string | number>) =>
      fill(labels?.[key] ?? DEFAULT_LABELS[key], values),
    [labels]
  );
  const label = labelProp ?? text("label");
  const [internalItems, setInternalItems] = React.useState(defaultItems);
  const items = controlledItems ?? internalItems;
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) throw new Error("SortableStack 的 id 不能重复");
  if (children === undefined && !renderItem) throw new Error("SortableStack 需要 children 或 renderItem");

  const [previous, setPrevious] = React.useState<string[] | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const dragStart = React.useRef<string[] | null>(null);
  const pendingFocus = React.useRef<string | null>(null);
  const live = React.useRef(items);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const instructionsId = React.useId();

  React.useLayoutEffect(() => {
    live.current = items;
    const focusId = pendingFocus.current;
    if (!focusId) return;
    pendingFocus.current = null;
    const escaped = typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(focusId) : focusId.replace(/"/g, "");
    const button = rootRef.current?.querySelector<HTMLButtonElement>(`button[data-sortable-id="${escaped}"]`);
    button?.focus({ preventScroll: true });
  });

  const change = React.useCallback(
    (next: T[]) => {
      live.current = next;
      if (controlledItems === undefined) setInternalItems(next);
      onItemsChange?.(next);
    },
    [controlledItems, onItemsChange]
  );

  const reorder = React.useCallback(
    (nextIds: string[]) => {
      if (disabled) return;
      const byId = new Map(live.current.map((item) => [item.id, item]));
      const next = nextIds.flatMap((id) => {
        const item = byId.get(id);
        return item ? [item] : [];
      });
      if (next.length === live.current.length && new Set(nextIds).size === next.length) change(next);
    },
    [change, disabled]
  );

  const move = React.useCallback(
    (id: string, direction: MoveDirection) => {
      const current = live.current;
      const from = current.findIndex((item) => item.id === id);
      const to =
        direction === "first" ? 0 : direction === "last" ? current.length - 1 : from + direction;
      if (disabled || from < 0 || to < 0 || to >= current.length || from === to) return;
      const next = [...current];
      const [item] = next.splice(from, 1);
      if (!item) return;
      next.splice(to, 0, item);
      pendingFocus.current = id;
      setPrevious(current.map((entry) => entry.id));
      change(next);
      setAnnouncement(
        text("moved", { item: getItemLabel(item), position: to + 1, total: current.length })
      );
    },
    [change, disabled, getItemLabel, text]
  );

  const idKey = ids.join("\0");
  React.useEffect(() => {
    const currentIds = idKey.length ? idKey.split("\0") : [];
    setPrevious((current) => {
      if (!current) return current;
      if (current.length !== currentIds.length || current.some((id) => !currentIds.includes(id))) return null;
      return current;
    });
  }, [idKey]);

  const canUndo =
    previous !== null &&
    previous.length === ids.length &&
    previous.every((id) => ids.includes(id)) &&
    previous.some((id, index) => id !== ids[index]);

  const undo = React.useCallback(() => {
    if (disabled || !previous) return;
    const changed = previous.some((id, index) => id !== ids[index]);
    if (!changed) return;
    pendingFocus.current = previous.find((id, index) => id !== ids[index]) ?? previous[0] ?? null;
    reorder(previous);
    setPrevious(null);
    setAnnouncement(text("restored"));
  }, [disabled, ids, previous, reorder, text]);

  const context = React.useMemo<StackContextValue>(
    () => ({
      ids,
      labels: new Map(items.map((item) => [item.id, getItemLabel(item)])),
      label,
      disabled,
      instructionsId,
      itemClassName,
      text,
      canUndo,
      reorder,
      move,
      undo,
      beginDrag: () => {
        dragStart.current = live.current.map((item) => item.id);
      },
      finishDrag: (id) => {
        const before = dragStart.current;
        dragStart.current = null;
        const current = live.current;
        const index = current.findIndex((item) => item.id === id);
        const item = current[index];
        if (!item || !before?.some((oldId, at) => oldId !== current[at]?.id)) return;
        setPrevious(before);
        setAnnouncement(
          text("moved", { item: getItemLabel(item), position: index + 1, total: current.length })
        );
      },
    }),
    [
      canUndo,
      disabled,
      getItemLabel,
      ids,
      instructionsId,
      itemClassName,
      items,
      label,
      move,
      reorder,
      text,
      undo,
    ]
  );

  return (
    <StackContext.Provider value={context}>
      <div ref={rootRef} className={cn("flex flex-col gap-2", className)}>
        <p id={instructionsId} className="sr-only">
          {text("instructions")}
        </p>
        {children === undefined ? (
          <>
            <SortableStackGroup>
              {items.map((item, index) => (
                <SortableStackItem key={item.id} id={item.id}>
                  <SortableStackHandle />
                  <SortableStackItemContent>{renderItem?.(item, index)}</SortableStackItemContent>
                </SortableStackItem>
              ))}
            </SortableStackGroup>
            {showUndo ? <SortableStackUndo /> : null}
          </>
        ) : typeof children === "function" ? (
          children(items)
        ) : (
          children
        )}
        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>
      </div>
    </StackContext.Provider>
  );
}

export interface SortableStackGroupProps extends Omit<HTMLMotionProps<"ul">, "children"> {
  children?: React.ReactNode;
}

export function SortableStackGroup({ className, ...props }: SortableStackGroupProps) {
  const context = useStack("SortableStackGroup");
  return (
    <Reorder.Group
      {...props}
      as="ul"
      axis="y"
      values={context.ids}
      onReorder={context.reorder}
      aria-label={props["aria-label"] ?? context.label}
      className={cn("flex flex-col gap-2", className)}
    />
  );
}

export interface SortableStackItemProps extends Omit<HTMLMotionProps<"li">, "id" | "value" | "children"> {
  /** 与根组件里某一项的 id 相同，也用作列表键 */
  id: string;
  children?: React.ReactNode;
}

export function SortableStackItem({ id, children, className, onDragStart, onDragEnd, ...props }: SortableStackItemProps) {
  const context = useStack("SortableStackItem");
  const controls = useDragControls();
  const reduce = useReducedMotionConfig() ?? false;
  const label = context.labels.get(id);
  if (label === undefined) throw new Error(`SortableStackItem「${id}」不在当前列表里`);
  const position = context.ids.indexOf(id) + 1;

  return (
    <ItemContext.Provider value={{ id, label, controls }}>
      <Reorder.Item
        {...props}
        as="li"
        value={id}
        tabIndex={-1}
        dragListener={false}
        dragControls={controls}
        layout="position"
        transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
        onDragStart={(event, info) => {
          context.beginDrag();
          onDragStart?.(event, info);
        }}
        onDragEnd={(event, info) => {
          context.finishDrag(id);
          onDragEnd?.(event, info);
        }}
        whileDrag={reduce ? undefined : { scale: 1.02 }}
        aria-posinset={position}
        aria-setsize={context.ids.length}
        className={cn(
          "relative flex items-center gap-3 rounded-control border border-line bg-surface px-3 py-2.5",
          context.itemClassName,
          className
        )}
      >
        {children}
      </Reorder.Item>
    </ItemContext.Provider>
  );
}

export function SortableStackHandle({
  children,
  className,
  disabled,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  ref,
  ...props
}: React.ComponentPropsWithRef<"button">) {
  const context = useStack("SortableStackHandle");
  const item = React.useContext(ItemContext);
  const handleRef = React.useRef<HTMLButtonElement>(null);
  // 触屏上按住手柄 300 毫秒才拖，竖着滑过去交给页面滚动
  const gate = useDragGate(handleRef, "hold");
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      handleRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  if (!item) throw new Error("SortableStackHandle 需要放在 SortableStackItem 里");
  const unavailable = Boolean(disabled || context.disabled);

  return (
    <button
      type="button"
      data-sortable-id={item.id}
      aria-label={context.text("reorder", { item: item.label })}
      aria-describedby={context.instructionsId}
      aria-keyshortcuts="ArrowUp ArrowDown Home End"
      disabled={unavailable}
      ref={setRef}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || unavailable || event.button !== 0) return;
        const native = event.nativeEvent;
        const target = event.currentTarget;
        gate.down(event, () => {
          target.focus({ preventScroll: true });
          item.controls.start(native);
        });
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        gate.move(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        gate.up(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        gate.cancel();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || unavailable || event.altKey || event.ctrlKey || event.metaKey) return;
        const direction =
          event.key === "ArrowUp"
            ? -1
            : event.key === "ArrowDown"
              ? 1
              : event.key === "Home"
                ? "first"
                : event.key === "End"
                  ? "last"
                  : null;
        if (direction === null) return;
        event.preventDefault();
        context.move(item.id, direction);
      }}
      className={cn(
        "flex size-8 shrink-0 cursor-grab touch-manipulation items-center justify-center rounded-full text-fg-muted outline-none select-none focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    >
      {children ?? <GripVertical className="size-4" aria-hidden="true" />}
    </button>
  );
}

export function SortableStackItemContent({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  return <div className={cn("min-w-0 flex-1", className)} {...props} />;
}

export function SortableStackUndo({
  children,
  className,
  disabled,
  onClick,
  ...props
}: React.ComponentPropsWithRef<"button">) {
  const context = useStack("SortableStackUndo");
  return (
    <button
      type="button"
      disabled={disabled || context.disabled || !context.canUndo}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.undo();
      }}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 self-start rounded-control px-2.5 text-xs text-fg-secondary outline-none hover:bg-well focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <Undo2 className="size-3.5" aria-hidden="true" />
          {context.text("undo")}
        </>
      )}
    </button>
  );
}
