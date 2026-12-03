"use client";

import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { PartyPopper } from "lucide-react";
import { cn } from "@/lib/cn";
import { PRESS_SCALE, SPRING_SNAPPY } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const MAX_CONCURRENT_PARTICLES = 320;
const SPAWN_WINDOW_MS = 70;
const FADE_TAIL_MS = 600;
const GRAVITY = 680;
const DRAG_PER_60FPS = 0.935;
const FALLBACK_COLORS = [
  "rgb(194, 59, 38)",
  "rgb(44, 107, 94)",
  "rgb(200, 145, 58)",
  "rgb(76, 107, 138)",
  "rgb(156, 94, 122)",
];

export interface ConfettiBurstOptions {
  /** 发射点：可传 DOM 元素取其几何中心，或视口像素坐标；默认视口中心 */
  origin?: HTMLElement | { x: number; y: number } | null;
  /** 本次发射纸片数量。默认 80 */
  count?: number;
  /** 颜色数组；不传则运行时读取主题强调色与图表色令牌 */
  colors?: string[];
  /** 发射中心角度（度），90 为垂直向上。默认 90 */
  angle?: number;
  /** 扇形张角（度）。默认 70 */
  spread?: number;
  /** 初速度倍率。默认 1 */
  velocity?: number;
  /** 强制开启减弱动效跳过绘制 */
  reducedMotion?: boolean;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  shape: "rect" | "circle";
  color: string;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  wobble: number;
  wobbleSpeed: number;
  wobbleAmp: number;
  bornAt: number;
  lifeMs: number;
  terminalVy: number;
}

interface ConfettiEngine {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  particles: ConfettiParticle[];
  rafId: number | null;
  lastTime: number;
  paused: boolean;
  width: number;
  height: number;
  resolvers: Array<() => void>;
}

const engine: ConfettiEngine = {
  canvas: null,
  ctx: null,
  particles: [],
  rafId: null,
  lastTime: 0,
  paused: false,
  width: 0,
  height: 0,
  resolvers: [],
};

function readThemePalette(): string[] {
  if (typeof window === "undefined") return FALLBACK_COLORS;
  try {
    const styles = window.getComputedStyle(document.documentElement);
    const vars = ["--accent", "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"];
    const resolved = vars
      .map((name) => styles.getPropertyValue(name).trim())
      .filter((v) => v.length > 0);
    return resolved.length > 0 ? resolved : FALLBACK_COLORS;
  } catch {
    return FALLBACK_COLORS;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resolveOrigin(origin?: ConfettiBurstOptions["origin"]): { x: number; y: number } {
  if (typeof window === "undefined") return { x: 0, y: 0 };
  if (origin && typeof HTMLElement !== "undefined" && origin instanceof HTMLElement) {
    const rect = origin.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  } else if (origin && typeof origin === "object" && "x" in origin && "y" in origin) {
    return { x: origin.x, y: origin.y };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function resizeCanvas() {
  if (!engine.canvas || typeof window === "undefined") return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  engine.width = w;
  engine.height = h;
  engine.canvas.width = Math.max(1, Math.floor(w * dpr));
  engine.canvas.height = Math.max(1, Math.floor(h * dpr));
  engine.canvas.style.width = `${w}px`;
  engine.canvas.style.height = `${h}px`;
  if (engine.ctx) {
    engine.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function handleVisibilityChange() {
  if (typeof document === "undefined") return;
  engine.paused = document.hidden;
  if (!engine.paused) {
    engine.lastTime = performance.now();
  }
}

function teardownCanvas() {
  if (engine.rafId !== null) {
    cancelAnimationFrame(engine.rafId);
    engine.rafId = null;
  }
  if (typeof window !== "undefined") {
    window.removeEventListener("resize", resizeCanvas);
  }
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }
  if (engine.canvas) {
    engine.canvas.remove();
    engine.canvas = null;
    engine.ctx = null;
  }
  engine.particles = [];
  const pending = engine.resolvers.splice(0);
  for (const resolve of pending) resolve();
}

function ensureCanvas(): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  if (!engine.canvas) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("data-slot", "confetti-canvas");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "calc(var(--z-toast, 100) + 10)";
    document.body.appendChild(canvas);
    engine.canvas = canvas;
    engine.ctx = canvas.getContext("2d");
    engine.paused = document.hidden;
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }
  return true;
}

function stepFrame(now: number) {
  if (engine.particles.length === 0) {
    teardownCanvas();
    return;
  }

  if (engine.paused) {
    engine.lastTime = now;
    engine.rafId = requestAnimationFrame(stepFrame);
    return;
  }

  const dt = Math.min(0.05, Math.max(0.001, (now - engine.lastTime) / 1000));
  engine.lastTime = now;

  const ctx = engine.ctx;
  if (ctx) {
    ctx.clearRect(0, 0, engine.width, engine.height);
  }

  const drag = Math.pow(DRAG_PER_60FPS, dt * 60);
  const nextParticles: ConfettiParticle[] = [];

  for (const p of engine.particles) {
    const age = now - p.bornAt;
    if (age < 0) {
      nextParticles.push(p);
      continue;
    }
    if (age >= p.lifeMs || p.y > engine.height + 48) {
      continue;
    }

    p.vx *= drag;
    p.vy = p.vy * drag + GRAVITY * dt;
    if (p.vy > p.terminalVy) {
      p.vy += (p.terminalVy - p.vy) * Math.min(1, dt * 4.5);
    }

    p.wobble += p.wobbleSpeed * dt;
    p.x += (p.vx + Math.sin(p.wobble) * p.wobbleAmp) * dt;
    p.y += p.vy * dt;
    p.rotation += p.rotationSpeed * dt;
    p.flip += p.flipSpeed * dt;

    const remaining = p.lifeMs - age;
    const alpha = remaining < FADE_TAIL_MS ? Math.max(0, remaining / FADE_TAIL_MS) : 1;

    if (ctx && alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const flipScale = Math.max(0.18, Math.abs(Math.cos(p.flip)));
        const w = p.size;
        const h = p.size * p.aspect * flipScale;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }

    nextParticles.push(p);
  }

  engine.particles = nextParticles;

  if (engine.particles.length === 0) {
    teardownCanvas();
    return;
  }

  engine.rafId = requestAnimationFrame(stepFrame);
}

/**
 * 清理当前活跃的礼花画布与全部纸片，用于路由切换或测试重置。
 */
export function clearConfetti(): void {
  teardownCanvas();
}

/**
 * 命令式触发一次全屏礼花绽放，画布按需挂载、纸片落尽后自动卸载并兑现 Promise。
 */
export function confettiBurst(options: ConfettiBurstOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (options.reducedMotion || prefersReducedMotion()) {
    return Promise.resolve();
  }

  if (!ensureCanvas()) return Promise.resolve();

  const count = Math.max(1, Math.min(200, Math.round(options.count ?? 80)));
  const spreadDeg = options.spread ?? 70;
  const centerAngleDeg = options.angle ?? 90;
  const velocityScale = Math.max(0.25, options.velocity ?? 1);
  const colors = options.colors && options.colors.length > 0 ? options.colors : readThemePalette();
  const origin = resolveOrigin(options.origin);
  const now = performance.now();

  for (let i = 0; i < count; i++) {
    const angleDeg = centerAngleDeg + (Math.random() - 0.5) * spreadDeg;
    const rad = (angleDeg * Math.PI) / 180;
    const speed = (360 + Math.random() * 440) * velocityScale;

    engine.particles.push({
      x: origin.x + (Math.random() - 0.5) * 6,
      y: origin.y + (Math.random() - 0.5) * 6,
      vx: Math.cos(rad) * speed,
      vy: -Math.sin(rad) * speed,
      size: 6 + Math.random() * 4.5,
      aspect: 0.52 + Math.random() * 0.38,
      shape: i % 4 === 0 ? "circle" : "rect",
      color: colors[i % colors.length] ?? FALLBACK_COLORS[0],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 9,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 4 + Math.random() * 7,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 3 + Math.random() * 4,
      wobbleAmp: 24 + Math.random() * 42,
      bornAt: now + Math.random() * SPAWN_WINDOW_MS,
      lifeMs: 2400 + Math.random() * 1000,
      terminalVy: 170 + Math.random() * 90,
    });
  }

  if (engine.particles.length > MAX_CONCURRENT_PARTICLES) {
    engine.particles.splice(0, engine.particles.length - MAX_CONCURRENT_PARTICLES);
  }

  const promise = new Promise<void>((resolve) => {
    engine.resolvers.push(resolve);
  });

  if (engine.rafId === null) {
    engine.lastTime = now;
    engine.rafId = requestAnimationFrame(stepFrame);
  }

  return promise;
}

export interface ConfettiBurstProps {
  /** 自定义触发子元素；省略时渲染默认庆祝按钮 */
  children?: React.ReactNode;
  /** 受控触发信号，从 false 变为 true 时从组件中心发射礼花 */
  trigger?: boolean;
  /** 每次发射纸片数量。默认 80 */
  count?: number;
  /** 发射中心角度（度）。默认 90 */
  angle?: number;
  /** 扇形张角（度）。默认 70 */
  spread?: number;
  /** 初速度倍率。默认 1 */
  velocity?: number;
  /** 自定义颜色数组 */
  colors?: string[];
  /** 默认按钮文案（未传 children 时生效）。默认「庆祝礼花」 */
  label?: string;
  /** 禁用触发。默认 false */
  disabled?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 触发礼花时的回调 */
  onBurst?: () => void;
  /** 附加样式类 */
  className?: string;
}

/**
 * 礼花绽放：提供声明式包裹或默认触发按钮，与命令式 `confettiBurst()` 共用同一按需全屏画布。
 */
export function ConfettiBurst({
  children,
  trigger,
  count = 80,
  angle = 90,
  spread = 70,
  velocity = 1,
  colors,
  label = "庆祝礼花",
  disabled = false,
  sound = true,
  onBurst,
  className,
}: ConfettiBurstProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const hostRef = React.useRef<HTMLElement>(null);
  const prevTriggerRef = React.useRef(Boolean(trigger));

  const fireFromHost = React.useCallback(() => {
    if (disabled) return;
    if (sound) playSound("success");
    onBurst?.();
    void confettiBurst({
      origin: hostRef.current,
      count,
      angle,
      spread,
      velocity,
      colors,
      reducedMotion: reduce,
    });
  }, [angle, colors, count, disabled, onBurst, reduce, sound, spread, velocity]);

  React.useEffect(() => {
    const next = Boolean(trigger);
    const prev = prevTriggerRef.current;
    prevTriggerRef.current = next;
    if (next && !prev) {
      fireFromHost();
    }
  }, [fireFromHost, trigger]);

  if (children) {
    return (
      <span
        ref={(node) => {
          hostRef.current = node;
        }}
        data-slot="confetti-burst"
        className={cn("inline-flex touch-manipulation", className)}
        {...tapGuard.handlers}
        onClick={(event) => {
          if (event.defaultPrevented || disabled) return;
          fireFromHost();
        }}
      >
        {children}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={(node) => {
          hostRef.current = node;
        }}
        type="button"
        data-slot="confetti-burst"
        disabled={disabled}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE }}
        transition={SPRING_SNAPPY}
        onClick={fireFromHost}
        className={cn(
          "inline-flex h-control-md touch-manipulation select-none items-center justify-center gap-2 rounded-pill border border-accent-border bg-accent-soft px-4 text-xs font-medium text-accent outline-none transition-[background-color,border-color,color] duration-150",
          "hover:bg-accent hover:text-accent-fg",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          className
        )}
      >
        <PartyPopper aria-hidden="true" className="size-4" />
        <span>{label}</span>
      </motion.button>
    </span>
  );
}
