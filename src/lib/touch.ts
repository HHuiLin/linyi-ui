"use client";

import * as React from "react";

/*
 * 触控工具：手势起手、方向锁定、点按判定和悬停能力。
 * 规则见 docs/规范/04-动效.md 第 8 节：嵌在页面流里的组件，手指落在上面也必须能滑动页面。
 */

/** 移动超过这么多像素才算开始拖 */
export const DRAG_SLOP = 5;
/** 按下到松开移动超过这么多像素，就是在滑页面，不算点击 */
export const TAP_SLOP = 8;
/** 纵向手势或二维拖动放在页面中间时，长按这么久才起手 */
export const LONG_PRESS_MS = 300;
/** 松手速度上限，单位像素每秒 */
export const MAX_RELEASE_VELOCITY = 1500;

export type GestureAxis = "x" | "y";

/** 只有能悬停的精确指针才跟手。触摸屏上关掉磁吸和倾斜，避免点一下停在悬停。 */
export function isFinePointer() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/** 能否悬停，随设备切换更新。服务端和首帧按不能悬停处理。 */
export function useHoverCapable() {
  return React.useSyncExternalStore(
    (notify) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
      const query = window.matchMedia(HOVER_QUERY);
      query.addEventListener?.("change", notify);
      return () => query.removeEventListener?.("change", notify);
    },
    isFinePointer,
    () => false
  );
}

/**
 * 方向锁定：还没移够 slop 时返回 null；移够了，哪个方向分量明显更大就锁哪个。
 * `bias` 大于 1 时更偏向纵向，横向拖动的组件用它把含糊的斜滑交给页面滚动。
 */
export function lockAxis(dx: number, dy: number, slop = DRAG_SLOP, bias = 1.2): GestureAxis | null {
  if (Math.abs(dx) < slop && Math.abs(dy) < slop) return null;
  return Math.abs(dx) > Math.abs(dy) * bias ? "x" : "y";
}

/** 按下到松开的位移是否还算一次点按 */
export function isTapMove(dx: number, dy: number, slop = TAP_SLOP) {
  return Math.hypot(dx, dy) <= slop;
}

/** 速度封顶，避免一甩飞出去太远 */
export function clampVelocity(velocity: number, max = MAX_RELEASE_VELOCITY) {
  return Math.max(-max, Math.min(max, velocity));
}

/** 捕获或释放指针。指针已经被浏览器取消时，捕获和释放会抛错，这里吞掉。 */
export function capturePointer(element: Element, pointerId: number, on: boolean) {
  try {
    if (on) element.setPointerCapture?.(pointerId);
    else if (element.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // 没有活动指针时不处理
  }
}

/** 记最近几帧的位置，松手时算速度（像素每秒） */
export function createVelocityTracker(size = 5) {
  let samples: { t: number; v: number }[] = [];
  return {
    reset(t: number, v: number) {
      samples = [{ t, v }];
    },
    push(t: number, v: number) {
      samples.push({ t, v });
      if (samples.length > size) samples.shift();
    },
    velocity() {
      const first = samples[0];
      const last = samples[samples.length - 1];
      if (!first || !last || first === last) return 0;
      return ((last.v - first.v) / Math.max(1, last.t - first.t)) * 1000;
    },
  };
}

/**
 * 点按守卫：按下到松开移动超过 TAP_SLOP，或者中间发生过拖动，这次点击就不触发。
 * 把返回的处理函数挂在组件根节点上；拖动开始时调用 `markDragged()`。
 */
export function useTapGuard(slop = TAP_SLOP) {
  const start = React.useRef<{ x: number; y: number } | null>(null);
  const moved = React.useRef(false);

  const markDragged = React.useCallback(() => {
    moved.current = true;
  }, []);

  const onPointerDownCapture = React.useCallback((event: React.PointerEvent) => {
    start.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
  }, []);

  const onPointerMoveCapture = React.useCallback(
    (event: React.PointerEvent) => {
      const s = start.current;
      if (!s || moved.current) return;
      if (!isTapMove(event.clientX - s.x, event.clientY - s.y, slop)) moved.current = true;
    },
    [slop]
  );

  const onClickCapture = React.useCallback((event: React.MouseEvent) => {
    // 键盘触发的点击 detail 为 0，不拦
    if (moved.current && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
    }
    moved.current = false;
    start.current = null;
  }, []);

  return { markDragged, handlers: { onPointerDownCapture, onPointerMoveCapture, onClickCapture } };
}

export type DragGateMode = "hold" | "x" | "y";

/** 手势闸门接收的指针信息，React 指针事件、原生指针事件和手动拼出的触点都行 */
export interface GatePoint {
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
}

export interface DragGateResult {
  /** 没起手、位移不超过 TAP_SLOP，算一次点按 */
  tap: boolean;
  /** 这次真的拖过 */
  dragged: boolean;
}

/**
 * 嵌在页面流里的可拖组件用的手势闸门。鼠标和笔按下就起手；触屏按模式判断：
 * - `hold`：按住 LONG_PRESS_MS 不动才起手，没到时间先动了超过 DRAG_SLOP，就当在滑页面。
 *   用于纵向拖和二维拖，元素的 `touch-action` 用 `manipulation`。
 * - `x` / `y`：移动超过 DRAG_SLOP 后看方向，和模式一致才起手，否则交给页面。
 *   横向拖的元素用 `pan-y`。
 * 起手后，闸门在 `ref` 元素上拦住这次触摸的页面滚动。
 */
export function useDragGate(
  ref: React.RefObject<HTMLElement | SVGElement | null>,
  mode: DragGateMode = "hold",
  delay = LONG_PRESS_MS
) {
  const session = React.useRef<{
    id: number;
    origin: GatePoint;
    state: "pending" | "active" | "dead";
    timer: number | null;
    onStart: (origin: GatePoint) => void;
  } | null>(null);

  const stop = React.useCallback(() => {
    const s = session.current;
    if (s?.timer != null) window.clearTimeout(s.timer);
    session.current = null;
  }, []);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const block = (event: Event) => {
      if (session.current?.state === "active" && event.cancelable) event.preventDefault();
    };
    element.addEventListener("touchmove", block, { passive: false });
    return () => element.removeEventListener("touchmove", block);
  });

  React.useEffect(() => stop, [stop]);

  return React.useMemo(
    () => ({
      /** 按下。鼠标和笔立刻调用 onStart 并返回 true；触屏先等，起手时再调用 onStart */
      down(point: GatePoint, onStart: (origin: GatePoint) => void) {
        stop();
        const origin = { pointerId: point.pointerId, pointerType: point.pointerType, clientX: point.clientX, clientY: point.clientY };
        const s = { id: point.pointerId, origin, state: "pending" as "pending" | "active" | "dead", timer: null as number | null, onStart };
        session.current = s;
        if (point.pointerType !== "touch") {
          s.state = "active";
          onStart(origin);
          return true;
        }
        if (mode === "hold") {
          s.timer = window.setTimeout(() => {
            s.timer = null;
            if (session.current !== s || s.state !== "pending") return;
            s.state = "active";
            onStart(origin);
          }, delay);
        }
        return false;
      },
      /** 移动。返回 true 表示已经起手，组件照常拖 */
      move(point: GatePoint) {
        const s = session.current;
        if (!s || s.id !== point.pointerId || s.state === "dead") return false;
        if (s.state === "active") return true;
        const dx = point.clientX - s.origin.clientX;
        const dy = point.clientY - s.origin.clientY;
        if (mode === "hold") {
          if (!isTapMove(dx, dy, DRAG_SLOP)) {
            if (s.timer != null) window.clearTimeout(s.timer);
            s.timer = null;
            s.state = "dead";
          }
          return false;
        }
        const axis = lockAxis(dx, dy);
        if (!axis) return false;
        if (axis !== mode) {
          s.state = "dead";
          return false;
        }
        s.state = "active";
        s.onStart(s.origin);
        return true;
      },
      /** 松开 */
      up(point: GatePoint): DragGateResult {
        const s = session.current;
        if (!s || s.id !== point.pointerId) return { tap: false, dragged: false };
        const result = {
          tap: s.state === "pending" && isTapMove(point.clientX - s.origin.clientX, point.clientY - s.origin.clientY),
          dragged: s.state === "active",
        };
        stop();
        return result;
      },
      /** 指针被浏览器取消或组件放弃 */
      cancel: stop,
      /** 当前是否在拖 */
      isActive() {
        return session.current?.state === "active";
      },
    }),
    [delay, mode, stop]
  );
}
