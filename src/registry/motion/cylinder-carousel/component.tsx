"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { capturePointer, lockAxis } from "@/lib/touch";
import { SPRING_SMOOTH } from "@/lib/motion";

export interface CylinderCarouselItem {
  id: string;
  /** 播报和读屏用的名称 */
  label: string;
  content: React.ReactNode;
}

export interface CylinderCarouselProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  items: CylinderCarouselItem[];
  /** 受控：当前项序号 */
  index?: number;
  /** 非受控：初始序号 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** 卡片宽，单位像素 */
  itemWidth?: number;
  /** 卡片高，单位像素 */
  itemHeight?: number;
  /** 相邻卡片之间的间隙 */
  gap?: number;
  /** outside：卡片贴在圆柱外面；inside：站在圆柱里看内壁 */
  side?: "outside" | "inside";
  /** 透视距离，越小越夸张 */
  perspective?: number;
  /** 自动慢转。离开视口、指针悬停、聚焦和减弱动效时暂停 */
  autoPlay?: boolean;
  /** 自动旋转速度，每秒转过几张 */
  autoPlaySpeed?: number;
  /** 交互后多久恢复自动旋转，单位毫秒 */
  resumeDelay?: number;
  /** 区域名称 */
  "aria-label"?: string;
}

/** 惯性最多再转几张 */
const MAX_FLING = 4;
/** 松手速度换算成多转的张数 */
const FLING_FACTOR = 0.32;

function wrap(value: number, count: number) {
  return ((value % count) + count) % count;
}

/** 到目标序号最近的那个位置，转动走短的一边 */
function nearestPosition(current: number, target: number, count: number) {
  const base = Math.round(current);
  const offset = wrap(target - wrap(base, count) + count / 2, count) - count / 2;
  return base + offset;
}

interface SlotProps {
  item: CylinderCarouselItem;
  order: number;
  count: number;
  position: MotionValue<number>;
  angle: number;
  radius: number;
  side: "outside" | "inside";
  width: number;
  height: number;
  active: boolean;
  onPick: (order: number) => void;
}

function Slot({ item, order, count, position, angle, radius, side, width, height, active, onPick }: SlotProps) {
  const visibleArc = side === "inside" ? 72 : 96;
  // 离正前方越远越淡，转到背面就看不见
  const opacity = useTransform(position, (p) => {
    const distance = Math.abs(wrap(order - p + count / 2, count) - count / 2) * angle;
    if (distance >= visibleArc) return 0;
    return 1 - (distance / visibleArc) * 0.62;
  });
  const transform =
    side === "outside"
      ? `rotateY(${order * angle}deg) translateZ(${radius}px)`
      : `rotateY(${order * angle}deg) translateZ(${-radius}px)`;

  return (
    <motion.div
      role="group"
      aria-roledescription="卡片"
      aria-label={`${order + 1} / ${count}：${item.label}`}
      aria-hidden={active ? undefined : true}
      inert={!active}
      onClick={() => {
        if (!active) onPick(order);
      }}
      className={cn("absolute top-1/2 left-1/2 [backface-visibility:hidden]", !active && "cursor-pointer")}
      style={{ width, height, marginLeft: -width / 2, marginTop: -height / 2, transform, opacity }}
    >
      {item.content}
    </motion.div>
  );
}

/**
 * 圆柱轮播：卡片按等角贴在圆柱面上，拖动、滚轮、方向键都能转。
 * 旋转位置记在运动值里，换到另一张时才更新状态；松手后按速度多转几张，再吸附到最近一张。
 */
export function CylinderCarousel({
  items,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  itemWidth = 160,
  itemHeight = 200,
  gap = 16,
  side = "outside",
  perspective = 1100,
  autoPlay = false,
  autoPlaySpeed = 0.25,
  resumeDelay = 3000,
  className,
  style,
  "aria-label": ariaLabel = "圆柱轮播",
  ...props
}: CylinderCarouselProps) {
  const count = items.length;
  const reduceMotion = useReducedMotion() ?? false;
  const angle = 360 / Math.max(count, 1);
  const radius = Math.round((itemWidth + gap) / (2 * Math.tan(Math.PI / Math.max(count, 3))));
  const unit = itemWidth + gap;

  const position = useMotionValue(indexProp ?? defaultIndex);
  const ringRotate = useTransform(position, (p) => -p * angle);
  const [active, setActive] = React.useState(wrap(Math.round(indexProp ?? defaultIndex), count || 1));
  const [announce, setAnnounce] = React.useState(false);
  const [playing, setPlaying] = React.useState(autoPlay);
  const [inView, setInView] = React.useState(true);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const glide = React.useRef<AnimationPlaybackControls | null>(null);
  const drag = React.useRef<{ id: number; x: number; y: number; start: number; captured: boolean; samples: { t: number; p: number }[] } | null>(null);
  const idleUntil = React.useRef(0);
  const wheelTimer = React.useRef<number | undefined>(undefined);
  const movedByDrag = React.useRef(false);

  // 只有跨过一张时值才变，React 对相同的值不会重渲染
  useMotionValueEvent(position, "change", (p) => setActive(wrap(Math.round(p), count)));

  // 当前项变了再回调，拖动途中只在跨过一张时触发
  const lastReported = React.useRef(active);
  React.useEffect(() => {
    if (lastReported.current === active) return;
    lastReported.current = active;
    onIndexChange?.(active);
  }, [active, onIndexChange]);

  const settleTo = React.useCallback(
    (target: number, velocity = 0) => {
      glide.current?.stop();
      if (reduceMotion) {
        position.jump(target);
        return;
      }
      glide.current = animate(position, target, { ...SPRING_SMOOTH, velocity });
    },
    [position, reduceMotion]
  );

  const pause = React.useCallback(() => {
    idleUntil.current = performance.now() + resumeDelay;
  }, [resumeDelay]);

  const goTo = React.useCallback(
    (target: number) => {
      pause();
      setAnnounce(true);
      settleTo(nearestPosition(position.get(), wrap(target, count), count));
    },
    [count, pause, position, settleTo]
  );

  // 受控序号变化时转过去
  React.useEffect(() => {
    if (indexProp === undefined) return;
    if (wrap(Math.round(position.get()), count) === wrap(indexProp, count)) return;
    settleTo(nearestPosition(position.get(), wrap(indexProp, count), count));
  }, [count, indexProp, position, settleTo]);

  // 离开视口暂停自动旋转
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const autoRunning = autoPlay && playing && inView && !hovered && !focused && !reduceMotion;

  React.useEffect(() => {
    if (!autoRunning) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const busy = drag.current || glide.current?.state === "running" || now < idleUntil.current || document.hidden;
      if (!busy) position.set(position.get() + dt * autoPlaySpeed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPlaySpeed, autoRunning, position]);

  // 滚轮只接管横向；纵向留给页面
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      glide.current?.stop();
      pause();
      position.set(position.get() + event.deltaX / unit);
      window.clearTimeout(wheelTimer.current);
      wheelTimer.current = window.setTimeout(() => {
        setAnnounce(true);
        settleTo(Math.round(position.get()));
      }, 140);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelTimer.current);
    };
  }, [pause, position, settleTo, unit]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || count < 2) return;
    movedByDrag.current = false;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: position.get(),
      captured: false,
      samples: [{ t: event.timeStamp, p: position.get() }],
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.captured) {
      // 先判断方向：纵向拖动交给页面滚动。起手前不停惯性，免得竖着滑过时转盘停在半路
      const axis = lockAxis(dx, dy);
      if (!axis) return;
      if (axis === "y") {
        drag.current = null;
        return;
      }
      glide.current?.stop();
      state.start = position.get();
      state.captured = true;
      movedByDrag.current = true;
      capturePointer(event.currentTarget, event.pointerId, true);
    }
    const p = state.start - dx / unit;
    position.set(p);
    state.samples.push({ t: event.timeStamp, p });
    if (state.samples.length > 5) state.samples.shift();
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    drag.current = null;
    if (!state || state.id !== event.pointerId || !state.captured) return;
    pause();
    setAnnounce(true);
    const first = state.samples[0];
    const last = state.samples[state.samples.length - 1];
    const dt = Math.max(1, last.t - first.t) / 1000;
    const velocity = reduceMotion ? 0 : (last.p - first.p) / dt;
    const fling = Math.max(-MAX_FLING, Math.min(MAX_FLING, velocity * FLING_FACTOR));
    settleTo(Math.round(position.get() + fling), velocity);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    let target: number | null = null;
    if (event.key === "ArrowRight") target = active + 1;
    else if (event.key === "ArrowLeft") target = active - 1;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = count - 1;
    if (target === null) return;
    event.preventDefault();
    goTo(target);
  };

  if (count === 0) return null;
  const current = items[active];

  return (
    <div className={cn("relative w-full", className)} style={style} {...props}>
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="轮播"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false);
        }}
        onClickCapture={(event) => {
          // 拖动结束时的点击不算选中
          if (movedByDrag.current) {
            event.stopPropagation();
            movedByDrag.current = false;
          }
        }}
        className="relative w-full cursor-grab touch-pan-y overflow-hidden rounded-well outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        style={{ height: itemHeight + 48, perspective }}
      >
        <motion.div
          className="absolute inset-0 [transform-style:preserve-3d]"
          // 外侧时整环后退一个半径，正前方那张保持原尺寸
          style={{ rotateY: ringRotate, z: side === "inside" ? radius : -radius }}
        >
          {items.map((item, order) => (
            <Slot
              key={item.id}
              item={item}
              order={order}
              count={count}
              position={position}
              angle={angle}
              radius={radius}
              side={side}
              width={itemWidth}
              height={itemHeight}
              active={order === active}
              onPick={goTo}
            />
          ))}
        </motion.div>
      </div>

      <p aria-live={announce && !autoRunning ? "polite" : "off"} className="sr-only">
        {`第 ${active + 1} 张，共 ${count} 张：${current.label}`}
      </p>

      {autoPlay && !reduceMotion && (
        <button
          type="button"
          aria-label="自动旋转"
          aria-pressed={playing}
          onClick={() => setPlaying((v) => !v)}
          className="absolute right-2 bottom-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-pill border border-line bg-surface/90 text-fg-secondary outline-none backdrop-blur-sm transition-[color,transform] duration-150 hover:text-fg active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
        >
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
