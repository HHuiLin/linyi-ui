"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export type ResizableDirection = "horizontal" | "vertical";

interface PanelConstraint {
  id: string;
  minSize: number;
  maxSize: number;
}

interface GroupContextValue {
  direction: ResizableDirection;
  layout: number[];
  constraints: PanelConstraint[];
  registerPanel: (index: number, el: HTMLDivElement | null) => void;
  startDrag: (handleIndex: number, event: React.PointerEvent<HTMLElement>) => void;
  stepHandle: (handleIndex: number, deltaPct: number | "min" | "max") => void;
  resetLayout: () => void;
  draggingIndex: number | null;
}

const GroupContext = React.createContext<GroupContextValue | null>(null);

function useGroup(part: string) {
  const ctx = React.useContext(GroupContext);
  if (!ctx) throw new Error(`${part} 需要放在 <ResizablePanelGroup> 内`);
  return ctx;
}

const round = (n: number) => Math.round(n * 100) / 100;

export interface ResizablePanelGroupProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  children?: React.ReactNode;
  /** 排列方向，默认横向 */
  direction?: ResizableDirection;
  /** 受控：各面板占比（百分比，合计 100） */
  layout?: number[];
  /** 非受控初始占比；不填时读取各面板的 defaultSize，剩余均分 */
  defaultLayout?: number[];
  /** 松手或键盘调整后回调最终占比，拖拽过程中不触发 */
  onLayout?: (layout: number[]) => void;
  /** 键盘方向键每次调整的百分比，默认 5 */
  keyboardStep?: number;
}

/** 面板与分隔条需作为直接子元素按顺序排列 */
export function ResizablePanelGroup({
  children,
  direction = "horizontal",
  layout: layoutProp,
  defaultLayout,
  onLayout,
  keyboardStep = 5,
  className,
  ref,
  ...props
}: ResizablePanelGroupProps) {
  const items = React.Children.toArray(children).filter(React.isValidElement);
  const panelEls = items.filter(
    (el) => el.type === ResizablePanel
  ) as React.ReactElement<ResizablePanelProps>[];

  const baseId = React.useId();
  const constraints: PanelConstraint[] = panelEls.map((el, i) => ({
    id: el.props.id ?? `${baseId}-panel-${i}`,
    minSize: el.props.minSize ?? 0,
    maxSize: el.props.maxSize ?? 100,
  }));

  const initialLayout = React.useMemo(() => {
    if (defaultLayout && defaultLayout.length === panelEls.length) return defaultLayout;
    const given = panelEls.map((el) => el.props.defaultSize);
    const used = given.reduce<number>((sum, n) => sum + (n ?? 0), 0);
    const free = given.filter((n) => n === undefined).length;
    return given.map((n) => n ?? (free ? (100 - used) / free : 0));
    // 初始布局只在挂载时计算
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [innerLayout, setInnerLayout] = React.useState(initialLayout);
  const layout = layoutProp ?? innerLayout;
  const layoutRef = React.useRef(layout);
  layoutRef.current = layout;

  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const panelRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const cleanupRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => () => cleanupRef.current?.(), []);

  const commit = React.useCallback(
    (next: number[]) => {
      const rounded = next.map(round);
      if (layoutProp === undefined) setInnerLayout(rounded);
      onLayout?.(rounded);
    },
    [layoutProp, onLayout]
  );

  /** 只在相邻两块之间转移占比，并同时满足两块的最小与最大约束 */
  const shift = React.useCallback(
    (base: number[], i: number, delta: number) => {
      const a = constraints[i];
      const b = constraints[i + 1];
      if (!a || !b) return base;
      const lo = Math.max(a.minSize - base[i], base[i + 1] - b.maxSize);
      const hi = Math.min(a.maxSize - base[i], base[i + 1] - b.minSize);
      const d = Math.min(hi, Math.max(lo, delta));
      const next = [...base];
      next[i] = base[i] + d;
      next[i + 1] = base[i + 1] - d;
      return next;
    },
    [constraints]
  );

  const writeDom = (next: number[]) => {
    next.forEach((size, i) => {
      const el = panelRefs.current[i];
      if (el) el.style.flexGrow = String(size);
    });
  };

  const startDrag = (handleIndex: number, event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || !groupRef.current) return;
    event.preventDefault();
    const rect = groupRef.current.getBoundingClientRect();
    const total = direction === "horizontal" ? rect.width : rect.height;
    if (total <= 0) return;
    const startPos = direction === "horizontal" ? event.clientX : event.clientY;
    const start = [...layoutRef.current];
    let latest = start;
    const handle = event.currentTarget;
    handle.setPointerCapture?.(event.pointerId);
    setDraggingIndex(handleIndex);

    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = direction === "horizontal" ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";

    const onMove = (e: PointerEvent) => {
      const pos = direction === "horizontal" ? e.clientX : e.clientY;
      latest = shift(start, handleIndex, ((pos - startPos) / total) * 100);
      writeDom(latest);
    };
    const finish = () => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      cleanupRef.current = null;
    };
    const onUp = () => {
      finish();
      setDraggingIndex(null);
      if (latest !== start) commit(latest);
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
    cleanupRef.current = finish;
  };

  const stepHandle = (handleIndex: number, delta: number | "min" | "max") => {
    const base = layoutRef.current;
    const d = delta === "min" ? -100 : delta === "max" ? 100 : delta;
    const next = shift(base, handleIndex, d);
    if (next.some((n, i) => n !== base[i])) commit(next);
  };

  const ctx: GroupContextValue = {
    direction,
    layout,
    constraints,
    draggingIndex,
    registerPanel: (index, el) => {
      panelRefs.current[index] = el;
    },
    startDrag,
    // 数字表示步数，乘以 keyboardStep 得到百分比
    stepHandle: (i, d) => stepHandle(i, typeof d === "number" ? d * keyboardStep : d),
    resetLayout: () => commit(initialLayout),
  };

  let panelIndex = -1;
  const content = items.map((child) => {
    if (child.type === ResizablePanel) {
      panelIndex += 1;
      return React.cloneElement(child as React.ReactElement<InternalPanelProps>, { __index: panelIndex });
    }
    if (child.type === ResizableHandle) {
      return React.cloneElement(child as React.ReactElement<InternalHandleProps>, {
        __index: Math.max(0, panelIndex),
      });
    }
    return child;
  });

  return (
    <GroupContext.Provider value={ctx}>
      <div
        ref={(el) => {
          groupRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        data-slot="resizable-panel-group"
        data-direction={direction}
        data-orientation={direction}
        className={cn(
          "flex h-full w-full overflow-hidden",
          direction === "vertical" ? "flex-col" : "flex-row",
          className
        )}
        {...props}
      >
        {content}
      </div>
    </GroupContext.Provider>
  );
}

export interface ResizablePanelProps extends React.ComponentPropsWithRef<"div"> {
  /** 未传 defaultLayout 时的初始占比 */
  defaultSize?: number;
  /** 最小占比，默认 0 */
  minSize?: number;
  /** 最大占比，默认 100 */
  maxSize?: number;
}

interface InternalPanelProps extends ResizablePanelProps {
  __index?: number;
}

export function ResizablePanel({
  className,
  style,
  __index = 0,
  ref,
  ...rest
}: InternalPanelProps) {
  // 尺寸约束由外层分组读取，这里不透传到 DOM
  const { defaultSize, minSize, maxSize, ...props } = rest;
  void defaultSize;
  void minSize;
  void maxSize;
  const { layout, constraints, registerPanel } = useGroup("ResizablePanel");
  const size = layout[__index] ?? 0;
  return (
    <div
      ref={(el) => {
        registerPanel(__index, el);
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      id={constraints[__index]?.id}
      data-slot="resizable-panel"
      data-panel=""
      data-size={round(size)}
      className={cn("relative min-h-0 min-w-0 overflow-hidden", className)}
      style={{ flexGrow: size, flexShrink: 1, flexBasis: 0, ...style }}
      {...props}
    />
  );
}

export const resizableHandleVariants = cva(
  [
    "group/handle relative flex shrink-0 items-center justify-center bg-line outline-none",
    "transition-colors hover:bg-accent focus-visible:bg-accent data-[dragging=true]:bg-accent",
    // 扩大可拖拽热区，视觉上仍是 1px 细线
    "before:absolute before:content-['']",
  ].join(" "),
  {
    variants: {
      direction: {
        horizontal: "w-px cursor-col-resize touch-none before:inset-y-0 before:-inset-x-1.5",
        vertical: "h-px cursor-row-resize touch-none before:inset-x-0 before:-inset-y-1.5",
      },
    },
    defaultVariants: { direction: "horizontal" },
  }
);

export interface ResizableHandleProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    Omit<VariantProps<typeof resizableHandleVariants>, "direction"> {
  /** 显示中部握把 */
  withGrip?: boolean;
  /** 读屏名称 */
  "aria-label"?: string;
}

interface InternalHandleProps extends ResizableHandleProps {
  __index?: number;
}

export function ResizableHandle({
  className,
  withGrip = false,
  __index = 0,
  onKeyDown,
  onPointerDown,
  onDoubleClick,
  ...props
}: InternalHandleProps) {
  const { direction, layout, constraints, startDrag, stepHandle, resetLayout, draggingIndex } =
    useGroup("ResizableHandle");
  const before = constraints[__index];
  const after = constraints[__index + 1];
  const value = Math.round(layout[__index] ?? 0);
  const min = Math.max(before?.minSize ?? 0, (layout[__index] ?? 0) + (layout[__index + 1] ?? 0) - (after?.maxSize ?? 100));
  const max = Math.min(before?.maxSize ?? 100, (layout[__index] ?? 0) + (layout[__index + 1] ?? 0) - (after?.minSize ?? 0));
  const back = direction === "horizontal" ? "ArrowLeft" : "ArrowUp";
  const forward = direction === "horizontal" ? "ArrowRight" : "ArrowDown";

  return (
    <div
      role="separator"
      data-slot="resizable-handle"
      data-orientation={direction}
      tabIndex={0}
      aria-orientation={direction === "horizontal" ? "vertical" : "horizontal"}
      aria-controls={before?.id}
      aria-valuenow={value}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(max)}
      aria-label={props["aria-label"] ?? "调整面板大小"}
      data-dragging={draggingIndex === __index}
      className={cn(resizableHandleVariants({ direction }), className)}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) startDrag(__index, event);
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (!event.defaultPrevented) resetLayout();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const mult = event.shiftKey ? 2 : 1;
        if (event.key === back) stepHandle(__index, -mult);
        else if (event.key === forward) stepHandle(__index, mult);
        else if (event.key === "Home") stepHandle(__index, "min");
        else if (event.key === "End") stepHandle(__index, "max");
        else if (event.key === "Enter") resetLayout();
        else return;
        event.preventDefault();
      }}
      {...props}
    >
      {withGrip && (
        <span
          aria-hidden="true"
          className={cn(
            "z-[1] rounded-pill border border-line-strong bg-surface transition-colors group-hover/handle:border-accent group-data-[dragging=true]/handle:border-accent",
            direction === "horizontal" ? "h-6 w-1.5" : "h-1.5 w-6"
          )}
        />
      )}
    </div>
  );
}
