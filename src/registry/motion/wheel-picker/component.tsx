"use client";

import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export type WheelPickerOption = string | { label: string; value: string };

export interface WheelPickerProps {
  /** 滚轮上的行，字符串或带标签的值 */
  options: WheelPickerOption[];
  /** 当前值。传入后由外部控制 */
  value?: string;
  /** 未受控时的初始值 */
  defaultValue?: string;
  /** 中心行换成另一项时调用，拖动经过每一行也会调用 */
  onValueChange?: (value: string) => void;
  /** 窗口里能看见的行数，取奇数。默认 5 */
  visibleCount?: number;
  /** 每行高度，单位像素。默认 36 */
  itemHeight?: number;
  /** 关掉拖拽、滚轮和键盘 */
  disabled?: boolean;
  /** 每经过一行播放一声短音。默认关闭 */
  sound?: boolean;
  /** 加在外框上的类名 */
  className?: string;
  /** 滚轮的可读名称 */
  "aria-label"?: string;
}

const DEG = Math.PI / 180;
/** 行/毫秒²，越小滑得越远 */
const DECELERATION = 0.00042;
/** 行/毫秒，限制一次甩动的最快速度 */
const MAX_VELOCITY = 0.18;
/** 用松手前这一小段时间估算速度 */
const VELOCITY_WINDOW = 90;
const WHEEL_SENS = 0.012;
const WHEEL_SETTLE = 110;
const BACK = 1.35;

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(value, hi));
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeOutBack = (p: number) => 1 + (BACK + 1) * (p - 1) ** 3 + BACK * (p - 1) ** 2;

function optionValue(option: WheelPickerOption) {
  return typeof option === "string" ? option : option.value;
}

function optionLabel(option: WheelPickerOption) {
  return typeof option === "string" ? option : option.label;
}

export function WheelPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  visibleCount = 5,
  itemHeight = 36,
  disabled = false,
  sound = false,
  className,
  "aria-label": ariaLabel,
}: WheelPickerProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const controlled = value !== undefined;
  const last = Math.max(0, options.length - 1);

  const indexOf = React.useCallback(
    (next: string | undefined) => {
      const index = options.findIndex((option) => optionValue(option) === next);
      return index < 0 ? 0 : index;
    },
    [options]
  );

  const [internal, setInternal] = React.useState(() => {
    const seed = defaultValue ?? value;
    const index = options.findIndex((option) => optionValue(option) === seed);
    return options[index < 0 ? 0 : index] ? optionValue(options[index < 0 ? 0 : index]) : "";
  });
  const currentValue = controlled ? value : internal;

  const geometry = React.useMemo(() => {
    const rowsEachSide = Math.max(1, Math.floor(Math.max(3, visibleCount) / 2));
    const cutoff = rowsEachSide + 1;
    const itemAngle = 90 / cutoff;
    const radius = itemHeight / Math.tan(itemAngle * DEG);
    return {
      itemAngle,
      radius,
      hideBeyond: cutoff,
      height: Math.round(2 * radius * Math.sin(rowsEachSide * itemAngle * DEG) + itemHeight),
    };
  }, [visibleCount, itemHeight]);

  const containerRef = React.useRef<HTMLDivElement>(null);
  // 触屏上长按才转动，竖着滑过去交给页面滚动
  const gate = useDragGate(containerRef, "hold");
  const drumRef = React.useRef<HTMLUListElement>(null);
  const scroll = React.useRef(indexOf(currentValue));
  const rafRef = React.useRef(0);
  const dragFrame = React.useRef(0);
  const emitted = React.useRef(currentValue);
  const wheelSnap = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestY = React.useRef(0);
  const drag = React.useRef<{ y: number; scroll: number; pts: [number, number][] } | null>(null);

  const paint = React.useCallback(
    (position: number) => {
      const drum = drumRef.current;
      if (!drum) return;
      drum.style.transform = `translateZ(${-geometry.radius}px) rotateX(${geometry.itemAngle * position}deg)`;
      for (const node of Array.from(drum.children)) {
        const row = node as HTMLElement;
        const index = Number(row.dataset.index);
        const want = Math.abs(index - position) > geometry.hideBeyond ? "hidden" : "visible";
        if (row.style.visibility !== want) row.style.visibility = want;
      }
    },
    [geometry.hideBeyond, geometry.itemAngle, geometry.radius]
  );

  const emit = React.useCallback(
    (index: number) => {
      const option = options[clamp(index, 0, last)];
      if (!option) return;
      const next = optionValue(option);
      if (next === emitted.current) return;
      emitted.current = next;
      if (sound) playSound("keyup", { volume: 0.28, pitch: 1.55 });
      if (!controlled) setInternal(next);
      onValueChange?.(next);
    },
    [controlled, last, onValueChange, options, sound]
  );

  const stop = React.useCallback(() => cancelAnimationFrame(rafRef.current), []);

  const glide = React.useCallback(
    (to: number, duration: number, ease: (progress: number) => number = easeOutCubic) => {
      stop();
      const from = scroll.current;
      const distance = to - from;
      if (!distance || duration <= 0) {
        scroll.current = to;
        paint(to);
        emit(to);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const progress = (now - start) / duration;
        if (progress >= 1) {
          scroll.current = to;
          paint(to);
          emit(to);
          rafRef.current = 0;
          return;
        }
        scroll.current = from + distance * ease(progress);
        paint(scroll.current);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [emit, paint, stop]
  );

  const fling = React.useCallback(
    (velocity: number) => {
      const from = scroll.current;
      if (from < 0 || from > last) {
        glide(clamp(Math.round(from), 0, last), reduce ? 0 : 260);
        return;
      }
      const direction = Math.sign(velocity);
      const coast = ((velocity * velocity) / (2 * DECELERATION)) * direction;
      const to = clamp(Math.round(from + coast), 0, last);
      const duration = reduce
        ? 0
        : clamp(Math.sqrt(Math.abs(to - from)) * 300 + 240, 280, 1700);
      glide(to, duration, easeOutBack);
    },
    [glide, last, reduce]
  );

  const step = React.useCallback(
    (by: number) => {
      const to = clamp(Math.round(scroll.current) + by, 0, last);
      emit(to);
      glide(to, reduce ? 0 : 280, easeOutBack);
    },
    [emit, glide, last, reduce]
  );

  const beginDrag = React.useCallback(
    (y: number) => {
      stop();
      if (wheelSnap.current) clearTimeout(wheelSnap.current);
      drag.current = { y, scroll: scroll.current, pts: [[y, performance.now()]] };
      containerRef.current?.setAttribute("data-grabbing", "true");
    },
    [stop]
  );

  const moveDrag = React.useCallback(
    (y: number) => {
      const current = drag.current;
      if (!current) return;
      latestY.current = y;
      current.pts.push([y, performance.now()]);
      if (current.pts.length > 8) current.pts.shift();
      if (dragFrame.current) return;
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = 0;
        const active = drag.current;
        if (!active) return;
        let next = active.scroll + (active.y - latestY.current) / itemHeight;
        if (next < 0) next *= 0.3;
        else if (next > last) next = last + (next - last) * 0.3;
        scroll.current = next;
        paint(next);
        emit(Math.round(clamp(next, 0, last)));
      });
    },
    [emit, itemHeight, last, paint]
  );

  const endDrag = React.useCallback(() => {
    const current = drag.current;
    if (!current) return;
    if (dragFrame.current) {
      cancelAnimationFrame(dragFrame.current);
      dragFrame.current = 0;
    }
    drag.current = null;
    containerRef.current?.removeAttribute("data-grabbing");
    const points = current.pts;
    let velocity = 0;
    if (points.length > 1) {
      const newest = points[points.length - 1];
      let reference = points[0];
      for (const point of points) {
        if (newest[1] - point[1] <= VELOCITY_WINDOW) {
          reference = point;
          break;
        }
      }
      const elapsed = newest[1] - reference[1];
      if (elapsed > 0) {
        velocity = clamp((reference[0] - newest[0]) / itemHeight / elapsed, -MAX_VELOCITY, MAX_VELOCITY);
      }
    }
    fling(velocity);
  }, [fling, itemHeight]);

  const onWheel = React.useCallback(
    (event: WheelEvent) => {
      if (disabled || reduce) return;
      event.preventDefault();
      stop();
      const pixels = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const next = clamp(scroll.current + pixels * WHEEL_SENS, 0, last);
      scroll.current = next;
      paint(next);
      emit(Math.round(next));
      if (wheelSnap.current) clearTimeout(wheelSnap.current);
      wheelSnap.current = setTimeout(() => {
        glide(clamp(Math.round(scroll.current), 0, last), 240, easeOutBack);
      }, WHEEL_SETTLE);
    },
    [disabled, emit, glide, last, paint, reduce, stop]
  );

  React.useLayoutEffect(() => {
    if (drag.current || rafRef.current) return;
    const target = indexOf(currentValue);
    emitted.current = currentValue;
    if (Math.abs(scroll.current - target) < 0.001) {
      paint(scroll.current);
      return;
    }
    glide(target, reduce ? 0 : 260);
  }, [currentValue, glide, indexOf, paint, reduce]);

  React.useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(dragFrame.current);
      if (wheelSnap.current) clearTimeout(wheelSnap.current);
    },
    []
  );

  React.useEffect(() => {
    const element = containerRef.current;
    if (!element || reduce || disabled) return;
    const point = (touch: Touch) => ({
      pointerId: touch.identifier,
      pointerType: "touch",
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || event.touches.length > 1) {
        gate.cancel();
        return;
      }
      gate.down(point(touch), (origin) => beginDrag(origin.clientY));
    };
    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || !gate.move(point(touch)) || !drag.current) return;
      event.preventDefault();
      moveDrag(touch.clientY);
    };
    const onEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      const result = touch ? gate.up(point(touch)) : { dragged: false };
      if (!touch) gate.cancel();
      if (result.dragged || drag.current) endDrag();
    };
    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onMove, { passive: false });
    element.addEventListener("touchend", onEnd);
    element.addEventListener("touchcancel", onEnd);
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onMove);
      element.removeEventListener("touchend", onEnd);
      element.removeEventListener("touchcancel", onEnd);
      element.removeEventListener("wheel", onWheel);
    };
  }, [beginDrag, disabled, endDrag, gate, moveDrag, onWheel, reduce]);

  const selectedIndex = indexOf(currentValue);
  const selected = options[selectedIndex];

  if (reduce) {
    return (
      <div
        role="listbox"
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        className={cn(
          "overflow-auto rounded-control border border-line bg-surface py-1",
          disabled && "opacity-45",
          className
        )}
        style={{ maxHeight: geometry.height }}
      >
        {options.map((option) => {
          const next = optionValue(option);
          const chosen = next === currentValue;
          return (
            <div
              key={next}
              role="option"
              aria-selected={chosen}
              tabIndex={disabled ? -1 : chosen ? 0 : -1}
              onClick={() => {
                if (disabled) return;
                emit(options.findIndex((item) => optionValue(item) === next));
              }}
              onKeyDown={(event) => {
                if (disabled) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  emit(options.findIndex((item) => optionValue(item) === next));
                }
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-center text-xs outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                chosen ? "font-medium text-fg" : "text-fg-muted"
              )}
              style={{ height: itemHeight }}
            >
              {optionLabel(option)}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={selectedIndex}
      aria-valuetext={selected ? optionLabel(selected) : undefined}
      aria-disabled={disabled || undefined}
      onPointerDown={(event) => {
        if (disabled || event.pointerType === "touch" || event.button !== 0) return;
        event.preventDefault();
        beginDrag(event.clientY);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // 没有真实指针时捕获会失败，移动仍由元素上的事件继续。
        }
      }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        moveDrag(event.clientY);
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch") return;
        try {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        } catch {
          // 捕获本来就没有建立时，松开不需要再释放。
        }
        endDrag();
      }}
      onPointerCancel={(event) => {
        if (event.pointerType === "touch") return;
        endDrag();
      }}
      onKeyDown={(event) => {
        if (disabled) return;
        const at = Math.round(scroll.current);
        const map: Record<string, number> = {
          ArrowUp: -1,
          ArrowDown: 1,
          Home: -at,
          End: last - at,
        };
        if (!(event.key in map)) return;
        event.preventDefault();
        step(map[event.key]);
      }}
      className={cn(
        "relative cursor-grab touch-manipulation overflow-hidden rounded-control border border-line bg-surface outline-none select-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas data-[grabbing=true]:cursor-grabbing",
        disabled && "cursor-default opacity-45",
        className
      )}
      style={{ height: geometry.height, perspective: "880px" }}
    >
      <ul
        ref={drumRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 text-xs text-fg-secondary"
        style={{
          top: "50%",
          height: itemHeight,
          marginTop: -itemHeight / 2,
          transformStyle: "preserve-3d",
          maskImage: "linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)",
        }}
      >
        {options.map((option, index) => (
          <li
            key={optionValue(option)}
            data-index={index}
            className="absolute inset-x-0 flex items-center justify-center font-medium"
            style={{
              height: itemHeight,
              transform: `rotateX(${-index * geometry.itemAngle}deg) translateZ(${geometry.radius}px)`,
              backfaceVisibility: "hidden",
            }}
          >
            {optionLabel(option)}
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 border-y border-line"
        style={{ top: "50%", height: itemHeight, marginTop: -itemHeight / 2 }}
      />
    </div>
  );
}
