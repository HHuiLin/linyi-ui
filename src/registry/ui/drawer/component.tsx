"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { SPRING_SETTLE } from "@/lib/motion";
import { clampVelocity, createVelocityTracker } from "@/lib/touch";
import { blockEndingPointer, useInertWhileEnding } from "@/components/ui/inert-while-ending";

const useIsoLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** 拖拽释放时，向下速度超过该值（px/s）直接关闭 */
const CLOSE_VELOCITY = 700;
/** 拖过最低档位高度的这个比例后松手即关闭 */
const CLOSE_RATIO = 0.35;
const DEFAULT_SNAP_POINTS = [0.45, 0.9];

interface DrawerRootContextValue {
  setOpen: (open: boolean) => void;
  snapPoints: number[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  dismissible: boolean;
}

const DrawerRootContext = React.createContext<DrawerRootContextValue | null>(null);

function useDrawerRoot(part: string) {
  const ctx = React.useContext(DrawerRootContext);
  if (!ctx) throw new Error(`${part} 需要放在 <Drawer> 内`);
  return ctx;
}

interface DrawerDragContextValue {
  dragProps: React.HTMLAttributes<HTMLElement>;
  consumeClick: () => boolean;
  y: MotionValue<number>;
}

const DrawerDragContext = React.createContext<DrawerDragContextValue | null>(null);

function normalizeSnapPoints(points: number[] | undefined) {
  const list = (points && points.length > 0 ? points : DEFAULT_SNAP_POINTS)
    .map((p) => Math.min(1, Math.max(0.1, p)))
    .sort((a, b) => a - b);
  return Array.from(new Set(list));
}

export interface DrawerProps {
  children?: React.ReactNode;
  /** 受控：是否打开 */
  open?: boolean;
  /** 非受控：初始是否打开 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 停靠档位，按视口高度比例填写，如 `[0.45, 0.9]` */
  snapPoints?: number[];
  /** 受控：当前停靠档位（取 `snapPoints` 中的值） */
  snapPoint?: number;
  /** 非受控：每次打开时的初始档位，默认最低档 */
  defaultSnapPoint?: number;
  onSnapPointChange?: (snapPoint: number) => void;
  /** 允许下拉拖拽关闭，默认开启 */
  dismissible?: boolean;
  /** 打开时锁定页面并拦截外部交互，默认开启 */
  modal?: boolean;
}

export function Drawer({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  snapPoints: snapPointsProp,
  snapPoint: snapPointProp,
  defaultSnapPoint,
  onSnapPointChange,
  dismissible = true,
  modal = true,
}: DrawerProps) {
  const snapKey = (snapPointsProp ?? DEFAULT_SNAP_POINTS).join(",");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const snapPoints = React.useMemo(() => normalizeSnapPoints(snapPointsProp), [snapKey]);

  const defaultIndex = Math.max(
    0,
    defaultSnapPoint === undefined ? 0 : snapPoints.indexOf(defaultSnapPoint)
  );

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(defaultIndex);
  const controlledIndex =
    snapPointProp === undefined ? -1 : snapPoints.indexOf(snapPointProp);
  const activeIndex = controlledIndex >= 0 ? controlledIndex : uncontrolledIndex;

  const setActiveIndex = React.useCallback(
    (index: number) => {
      const next = Math.min(snapPoints.length - 1, Math.max(0, index));
      if (snapPointProp === undefined) setUncontrolledIndex(next);
      onSnapPointChange?.(snapPoints[next]);
    },
    [onSnapPointChange, snapPointProp, snapPoints]
  );

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (next && snapPointProp === undefined) setUncontrolledIndex(defaultIndex);
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [defaultIndex, onOpenChange, openProp, snapPointProp]
  );

  const ctx = React.useMemo<DrawerRootContextValue>(
    () => ({ setOpen, snapPoints, activeIndex, setActiveIndex, dismissible }),
    [activeIndex, dismissible, setActiveIndex, setOpen, snapPoints]
  );

  return (
    <DrawerRootContext.Provider value={ctx}>
      <BaseDialog.Root open={open} onOpenChange={(next) => setOpen(next)} modal={modal}>
        {children}
      </BaseDialog.Root>
    </DrawerRootContext.Provider>
  );
}

export const DrawerTrigger = BaseDialog.Trigger;
export const DrawerClose = BaseDialog.Close;

export const drawerContentVariants = cva(
  [
    "pointer-events-auto relative flex h-full w-full flex-col overflow-hidden",
    "rounded-t-panel border border-b-0 border-line-strong bg-surface text-fg shadow-dialog outline-none",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "max-w-md",
        md: "max-w-xl",
        full: "max-w-none",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface DrawerContentProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseDialog.Popup>, "className" | "style">,
    VariantProps<typeof drawerContentVariants> {
  className?: string;
  style?: React.CSSProperties;
  /** 显示顶部拖拽把手，默认显示 */
  showHandle?: boolean;
}

export function DrawerContent({
  className,
  style,
  size = "md",
  showHandle = true,
  children,
  ...props
}: DrawerContentProps) {
  const backdropRef = useInertWhileEnding<HTMLDivElement>();
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  const { setOpen, snapPoints, activeIndex, setActiveIndex, dismissible } =
    useDrawerRoot("DrawerContent");
  const reduceMotion = useReducedMotion() ?? false;
  const [vh, setVh] = React.useState(() =>
    typeof window === "undefined" ? 0 : window.innerHeight
  );

  const maxSnap = snapPoints[snapPoints.length - 1];
  const offsetOf = React.useCallback(
    (index: number) => (maxSnap - snapPoints[index]) * vh,
    [maxSnap, snapPoints, vh]
  );

  const y = useMotionValue(offsetOf(activeIndex));
  const lowestOffset = offsetOf(0);
  const lowestHeight = Math.max(1, snapPoints[0] * (vh || 640));
  const backdropOpacity = useTransform(y, [lowestOffset, lowestOffset + lowestHeight], [1, 0]);

  const animationRef = React.useRef<AnimationPlaybackControls | null>(null);
  const velocityTracker = React.useMemo(() => createVelocityTracker(5), []);
  const dragRef = React.useRef<{
    pointerId: number;
    startY: number;
    startOffset: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = React.useRef(false);

  React.useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const settleTo = React.useCallback(
    (index: number, velocity = 0) => {
      animationRef.current?.stop();
      const target = offsetOf(index);
      if (reduceMotion) {
        y.set(target);
        return;
      }
      animationRef.current = animate(y, target, {
        ...SPRING_SETTLE,
        velocity: clampVelocity(velocity),
      });
    },
    [offsetOf, reduceMotion, y]
  );

  // 档位或视口高度变化后，回到目标位置（拖拽进行中不干预）
  useIsoLayoutEffect(() => {
    if (dragRef.current) return;
    settleTo(activeIndex);
  }, [activeIndex, settleTo]);

  React.useEffect(() => () => animationRef.current?.stop(), []);

  const dragProps = React.useMemo<React.HTMLAttributes<HTMLElement>>(
    () => ({
      onPointerDown(event) {
        if (event.button !== 0) return;
        const target = event.target as HTMLElement;
        if (target.closest("input, textarea, select, a, [data-drawer-no-drag]")) return;
        animationRef.current?.stop();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        velocityTracker.reset(event.timeStamp, event.clientY);
        dragRef.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startOffset: y.get(),
          moved: false,
        };
      },
      onPointerMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const delta = event.clientY - drag.startY;
        if (Math.abs(delta) > 5) drag.moved = true;
        let next = drag.startOffset + delta;
        // 越过最高档继续上拉时只给四分之一的阻尼位移
        if (next < 0) next *= 0.25;
        // 不允许下拉关闭时，越过最低档同样只给阻尼位移
        const lowest = offsetOf(0);
        if (!dismissible && next > lowest) next = lowest + (next - lowest) * 0.25;
        y.set(next);
        velocityTracker.push(event.timeStamp, event.clientY);
      },
      onPointerUp(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        event.currentTarget.releasePointerCapture?.(event.pointerId);
        if (!drag.moved) {
          settleTo(activeIndex);
          return;
        }
        suppressClickRef.current = true;
        const current = y.get();
        const velocity = clampVelocity(velocityTracker.velocity());
        const lowest = offsetOf(0);
        const lowH = snapPoints[0] * vh;
        if (
          dismissible &&
          (current - lowest > lowH * CLOSE_RATIO ||
            (velocity > CLOSE_VELOCITY && current > lowest - 8))
        ) {
          setOpen(false);
          return;
        }
        const projected = current + velocity * 0.14;
        let nearest = 0;
        snapPoints.forEach((_, index) => {
          if (Math.abs(offsetOf(index) - projected) < Math.abs(offsetOf(nearest) - projected)) {
            nearest = index;
          }
        });
        if (nearest === activeIndex) settleTo(nearest, velocity);
        else {
          setActiveIndex(nearest);
          settleTo(nearest, velocity);
        }
      },
      onPointerCancel(event) {
        if (!dragRef.current) return;
        dragRef.current = null;
        event.currentTarget.releasePointerCapture?.(event.pointerId);
        settleTo(activeIndex);
      },
    }),
    [activeIndex, dismissible, offsetOf, setActiveIndex, setOpen, settleTo, snapPoints, velocityTracker, vh, y]
  );

  const dragCtx = React.useMemo<DrawerDragContextValue>(
    () => ({
      dragProps,
      y,
      consumeClick: () => {
        const suppressed = suppressClickRef.current;
        suppressClickRef.current = false;
        return suppressed;
      },
    }),
    [dragProps, y]
  );

  const resolvedSize = size ?? "md";
  const panelHeight = vh ? maxSnap * vh : `${maxSnap * 100}dvh`;
  const visibleHeight = vh ? snapPoints[activeIndex] * vh : `${snapPoints[activeIndex] * 100}dvh`;

  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        ref={backdropRef}
        data-slot="drawer-backdrop"
        onPointerDownCapture={blockEndingPointer}
        render={<motion.div style={reduceMotion ? undefined : { opacity: backdropOpacity }} />}
        className="fixed inset-0 z-[var(--z-modal)] bg-[var(--scrim-backdrop)] backdrop-blur-[4px] transition-opacity duration-200 motion-reduce:transition-none data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      <BaseDialog.Viewport
        data-slot="drawer-viewport"
        className="pointer-events-none fixed inset-0 z-[var(--z-modal)]"
      >
        <BaseDialog.Popup
          data-slot="drawer-popup"
          onPointerDownCapture={blockEndingPointer}
          className={cn(
            "pointer-events-none fixed inset-x-0 bottom-0 flex justify-center px-0 outline-none sm:px-4",
            "transition-[translate] duration-260 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            "data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full data-[ending-style]:duration-160"
          )}
          style={{ height: panelHeight, ...style }}
          data-snap-index={activeIndex}
          {...props}
          ref={popupRef}
        >
          <motion.div
            data-slot="drawer-content"
            data-size={resolvedSize}
            className={cn(drawerContentVariants({ size: resolvedSize }), className)}
            style={{ y }}
          >
            <div className="flex min-h-0 flex-col" style={{ height: visibleHeight }}>
              <DrawerDragContext.Provider value={dragCtx}>
                {showHandle && <DrawerHandle />}
                {children}
              </DrawerDragContext.Provider>
            </div>
          </motion.div>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/** 顶部把手：可拖拽，点击或方向键在档位之间切换 */
export function DrawerHandle({
  className,
  onClick,
  onKeyDown,
  ...props
}: React.ComponentPropsWithRef<"button">) {
  const { snapPoints, activeIndex, setActiveIndex } = useDrawerRoot("DrawerHandle");
  const drag = React.useContext(DrawerDragContext);
  const percent = Math.round(snapPoints[activeIndex] * 100);

  return (
    <button
      type="button"
      data-slot="drawer-handle"
      aria-label={`调整抽屉高度，当前 ${percent}%`}
      className={cn(
        "group flex h-7 w-full shrink-0 cursor-grab touch-none items-center justify-center outline-none active:cursor-grabbing",
        className
      )}
      {...drag?.dragProps}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || drag?.consumeClick()) return;
        setActiveIndex(activeIndex >= snapPoints.length - 1 ? 0 : activeIndex + 1);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "ArrowUp") {
          event.preventDefault();
          setActiveIndex(activeIndex + 1);
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          setActiveIndex(activeIndex - 1);
        }
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        className="h-1 w-10 rounded-pill bg-line-strong transition-colors group-hover:bg-fg-muted group-focus-visible:bg-accent"
      />
    </button>
  );
}

/** 头部同样可以拖拽；内部的输入框、链接与带 `data-drawer-no-drag` 的元素不触发拖拽 */
export function DrawerHeader({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  const drag = React.useContext(DrawerDragContext);
  return (
    <div
      data-slot="drawer-header"
      className={cn("shrink-0 touch-none space-y-1.5 px-5 pb-3", className)}
      {...drag?.dragProps}
      {...props}
    />
  );
}

export function DrawerTitle({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof BaseDialog.Title>, "className"> & {
  className?: string;
}) {
  return (
    <BaseDialog.Title
      data-slot="drawer-title"
      className={cn("text-sm font-semibold tracking-tight text-fg", className)}
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof BaseDialog.Description>, "className"> & {
  className?: string;
}) {
  return (
    <BaseDialog.Description
      data-slot="drawer-description"
      className={cn("text-xs leading-relaxed text-fg-secondary", className)}
      {...props}
    />
  );
}

export function DrawerBody({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="drawer-body"
      className={cn("min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pb-4", className)}
      {...props}
    />
  );
}

export function DrawerFooter({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "flex shrink-0 items-center justify-end gap-2 border-t border-line px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]",
        className
      )}
      {...props}
    />
  );
}
