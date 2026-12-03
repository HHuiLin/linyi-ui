"use client";

import * as React from "react";
import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";

export type WaveRevealOrigin = React.RefObject<HTMLElement | null> | { x: number; y: number };

export interface WaveRevealDetail {
  /** 停下来时的方向：true 表示下一屏已盖满 */
  revealed: boolean;
  /** 这一段途中是否被反向打断过 */
  interrupted: boolean;
}

export interface WaveRevealProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 当前屏 */
  children: React.ReactNode;
  /** 下一屏，波纹扩散后盖在当前屏上 */
  next: React.ReactNode;
  /** true 时盖上下一屏，改回 false 时收回 */
  revealed: boolean;
  /** 起点：元素引用取其中心，或相对容器的坐标；不传时取最近一次点击，再没有就取下边缘中点 */
  origin?: WaveRevealOrigin;
  /** 扩散时长，毫秒 */
  duration?: number;
  /** 波形起伏，像素 */
  amplitude?: number;
  /** 波形边缘的描边色，默认读强调色 */
  strokeColor?: string;
  /** 换屏完成时礼貌播报的文字 */
  announcement?: string;
  /** 每段动画停下时回调，被打断后掉头的那一段也会回调 */
  onRevealComplete?: (detail: WaveRevealDetail) => void;
}

const POINTS = 72;
/** 最近一次点击在这个时间内才算数，免得拿很久以前的位置当起点 */
const POINTER_FRESH_MS = 1500;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let lastPointer: { x: number; y: number; at: number } | null = null;
let pointerListeners = 0;
const recordPointer = (event: PointerEvent) => {
  lastPointer = { x: event.clientX, y: event.clientY, at: performance.now() };
};

/** 起伏的圆：两组正弦叠在一起，随时间流动；首尾收小振幅 */
function wavePath(cx: number, cy: number, radius: number, amplitude: number, phase: number) {
  if (radius <= 0.5) return "";
  const pts: [number, number][] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2;
    const r = Math.max(0, radius + amplitude * (Math.sin(a * 7 + phase) * 0.65 + Math.sin(a * 4 - phase * 1.4) * 0.35));
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  // 用中点做二次曲线，转角圆顺
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
  const start = mid(pts[POINTS - 1], pts[0]);
  let d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let i = 0; i < POINTS; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % POINTS]);
    d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

/**
 * 波纹换屏：下一屏从点击处以起伏的圆形扩散盖上来，边缘一条淡色描边。
 * 路径每帧由进度运动值算出后直接写到样式和属性上，不经过 React 状态。
 */
export function WaveReveal({
  children,
  next,
  revealed,
  origin,
  duration = 900,
  amplitude = 10,
  strokeColor = "var(--accent)",
  announcement,
  onRevealComplete,
  className,
  ...props
}: WaveRevealProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const progress = useMotionValue(revealed ? 1 : 0);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const baseRef = React.useRef<HTMLDivElement | null>(null);
  const nextRef = React.useRef<HTMLDivElement | null>(null);
  const strokeRef = React.useRef<SVGPathElement | null>(null);
  const geometry = React.useRef({ cx: 0, cy: 0, reach: 0 });
  const controls = React.useRef<AnimationPlaybackControls | null>(null);
  const interrupted = React.useRef(false);
  const shown = React.useRef(revealed);
  /** 正朝哪个方向走：朝显示时下一屏一开始就设为可见（靠裁切藏住），这样焦点能移进去 */
  const heading = React.useRef(revealed);
  // 首屏可见性只用初始值：之后由逐帧绘制接管，React 不再改它
  const [initialRevealed] = React.useState(revealed);
  const [message, setMessage] = React.useState("");

  const latest = React.useRef({ amplitude, reduceMotion, onRevealComplete });
  React.useLayoutEffect(() => {
    latest.current = { amplitude, reduceMotion, onRevealComplete };
  });

  // 全局只挂一个点击记录
  React.useEffect(() => {
    if (pointerListeners++ === 0) document.addEventListener("pointerdown", recordPointer, true);
    return () => {
      if (--pointerListeners === 0) document.removeEventListener("pointerdown", recordPointer, true);
    };
  }, []);

  /** 按当前进度画一帧 */
  const paint = React.useCallback(
    (p: number) => {
      const layer = nextRef.current;
      const stroke = strokeRef.current;
      if (!layer) return;
      layer.style.visibility = p <= 0 && !heading.current ? "hidden" : "visible";
      if (latest.current.reduceMotion) {
        layer.style.clipPath = "none";
        layer.style.opacity = String(p);
        if (stroke) stroke.setAttribute("d", "");
        return;
      }
      layer.style.opacity = "1";
      if (p >= 1) {
        layer.style.clipPath = "none";
        if (stroke) stroke.setAttribute("d", "");
        return;
      }
      const { cx, cy, reach } = geometry.current;
      const amp = latest.current.amplitude * Math.sin(Math.PI * p);
      const d = wavePath(cx, cy, p * reach, amp, performance.now() / 260);
      layer.style.clipPath = d ? `path("${d}")` : "inset(50%)";
      if (stroke) stroke.setAttribute("d", d);
    },
    []
  );

  React.useLayoutEffect(() => {
    paint(progress.get());
    return progress.on("change", paint);
  }, [paint, progress]);

  React.useLayoutEffect(() => {
    paint(progress.get());
  }, [paint, progress, reduceMotion]);

  // 两层的可操作性和焦点：不在显示中的那层 inert
  const setLayers = React.useCallback((showNext: boolean) => {
    const base = baseRef.current;
    const layer = nextRef.current;
    if (!base || !layer) return;
    const leaving = showNext ? base : layer;
    const entering = showNext ? layer : base;
    const hadFocus = leaving.contains(document.activeElement);
    leaving.inert = true;
    leaving.setAttribute("aria-hidden", "true");
    entering.inert = false;
    entering.removeAttribute("aria-hidden");
    if (hadFocus) {
      const target = entering.querySelector<HTMLElement>(FOCUSABLE);
      if (target) target.focus({ preventScroll: true });
      else {
        entering.tabIndex = -1;
        entering.focus({ preventScroll: true });
      }
    }
  }, []);

  React.useLayoutEffect(() => {
    if (shown.current === revealed) {
      setLayers(revealed);
      return;
    }
    shown.current = revealed;
    const root = rootRef.current;
    if (!root) return;

    // 量起点和要盖住的最远角
    const box = root.getBoundingClientRect();
    const width = root.offsetWidth;
    const height = root.offsetHeight;
    let cx = width / 2;
    let cy = height;
    const given = origin && ("current" in origin ? origin.current : origin);
    if (given && "getBoundingClientRect" in given) {
      const rect = given.getBoundingClientRect();
      cx = rect.left + rect.width / 2 - box.left;
      cy = rect.top + rect.height / 2 - box.top;
    } else if (given) {
      cx = given.x;
      cy = given.y;
    } else if (lastPointer && performance.now() - lastPointer.at < POINTER_FRESH_MS) {
      cx = lastPointer.x - box.left;
      cy = lastPointer.y - box.top;
    }
    cx = Math.min(width, Math.max(0, cx));
    cy = Math.min(height, Math.max(0, cy));
    // 起点变了而进度还在半路时，保持原起点，免得圆跳位
    if (progress.get() <= 0 || progress.get() >= 1) {
      const reach = Math.max(Math.hypot(cx, cy), Math.hypot(width - cx, cy), Math.hypot(cx, height - cy), Math.hypot(width - cx, height - cy));
      geometry.current = { cx, cy, reach: reach + amplitude * 2 + 2 };
    }

    heading.current = revealed;
    paint(progress.get());
    setLayers(revealed);
    setMessage("");

    if (controls.current) {
      controls.current.stop();
      interrupted.current = true;
    }
    const target = revealed ? 1 : 0;
    const from = progress.get();
    const remaining = Math.abs(target - from);
    const seconds = reduceMotion ? 0.2 * remaining : (duration / 1000) * Math.max(0.35, remaining);
    const finish = () => {
      controls.current = null;
      const detail = { revealed, interrupted: interrupted.current };
      interrupted.current = false;
      if (revealed && announcement) setMessage(announcement);
      latest.current.onRevealComplete?.(detail);
    };
    if (remaining === 0) {
      finish();
      return;
    }
    controls.current = animate(progress, target, {
      duration: seconds,
      ease: reduceMotion ? "linear" : EASE_OUT.ease,
      onComplete: finish,
    });
    // 只在方向变化时启动
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed]);

  React.useEffect(() => () => controls.current?.stop(), []);

  return (
    <div ref={rootRef} className={cn("relative isolate grid overflow-hidden", className)} {...props}>
      <div ref={baseRef} className="[grid-area:1/1] min-w-0">
        {children}
      </div>
      <div ref={nextRef} className="[grid-area:1/1] min-w-0 outline-none" style={{ visibility: initialRevealed ? "visible" : "hidden" }}>
        {next}
      </div>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
        <path ref={strokeRef} fill="none" stroke={strokeColor} strokeOpacity={0.55} strokeWidth={1.5} />
      </svg>
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  );
}
