"use client";

import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const DEFAULT_COLORS = [
  "var(--accent)",
  "var(--status-success)",
  "var(--status-warning)",
  "var(--status-info)",
];

const STAR_PATH = "M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z";
const MAX_ACTIVE_BURSTS = 6;
const CLEANUP_MS = 760;

interface BurstParticle {
  id: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
  rotate: number;
  kind: "star" | "dot";
  color: string;
}

interface BurstGroup {
  id: number;
  x: number;
  y: number;
  particles: BurstParticle[];
}

function buildParticles(count: number, radius: number, colors: string[]): BurstParticle[] {
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;
  const safeCount = Math.max(4, Math.min(24, Math.round(count)));
  return Array.from({ length: safeCount }, (_, index) => {
    const baseAngle = (index * Math.PI * 2) / safeCount;
    const jitter = ((index % 3) - 1) * 0.14 + (Math.random() - 0.5) * 0.24;
    const angle = baseAngle + jitter;
    const distance = radius * (0.55 + Math.random() * 0.55);
    const kind: "star" | "dot" = index % 3 === 2 ? "dot" : "star";
    return {
      id: index,
      dx: Number((Math.cos(angle) * distance).toFixed(2)),
      dy: Number((Math.sin(angle) * distance).toFixed(2)),
      size: kind === "star" ? 7 + Math.round(Math.random() * 3) : 4 + Math.round(Math.random() * 2),
      delay: Number((Math.random() * 0.06).toFixed(3)),
      rotate: Math.round((Math.random() - 0.5) * 140),
      kind,
      color: palette[index % palette.length] ?? DEFAULT_COLORS[0],
    };
  });
}

export interface ClickBurstHandle {
  /** 手动从指定相对坐标或几何中心补放一次爆点 */
  burst: (point?: { x: number; y: number }) => void;
}

export interface ClickBurstProps {
  /** 要包裹的任意可点击子元素 */
  children: React.ReactNode;
  /** 当前点击是否允许触发爆点（例如仅勾选时触发）。默认 true */
  enabled?: boolean;
  /** 单次粒子数量。默认 12 */
  count?: number;
  /** 粒子扩散半径（像素）。默认 34 */
  radius?: number;
  /** 指针点击起爆位置：跟随落点或强制居中。默认 pointer */
  origin?: "pointer" | "center";
  /** 自定义粒子色组（默认读取本库语义色变量） */
  colors?: string[];
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
  /** 暴露手动触发句柄 */
  ref?: React.Ref<ClickBurstHandle>;
}

/**
 * 点击爆点：无侵入包裹任意可点击控件，在落点或中心溅出四角星与圆点粒子并在播完后自动清理。
 */
export function ClickBurst({
  children,
  enabled = true,
  count = 12,
  radius = 34,
  origin = "pointer",
  colors = DEFAULT_COLORS,
  sound = true,
  className,
  ref,
}: ClickBurstProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const wrapperRef = React.useRef<HTMLSpanElement>(null);
  const nextIdRef = React.useRef(1);
  const timersRef = React.useRef<Map<number, number>>(new Map());
  const [bursts, setBursts] = React.useState<BurstGroup[]>([]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers.values()) {
        window.clearTimeout(id);
      }
      timers.clear();
    };
  }, []);

  const spawnBurst = React.useCallback(
    (point?: { x: number; y: number }) => {
      if (reduce) return;
      const el = wrapperRef.current;
      const rect = el?.getBoundingClientRect();
      const cx = point?.x ?? (rect ? rect.width / 2 : 0);
      const cy = point?.y ?? (rect ? rect.height / 2 : 0);

      const groupId = nextIdRef.current++;
      const group: BurstGroup = {
        id: groupId,
        x: cx,
        y: cy,
        particles: buildParticles(count, radius, colors),
      };

      setBursts((prev) => {
        const next = [...prev, group];
        if (next.length > MAX_ACTIVE_BURSTS) {
          const evicted = next.splice(0, next.length - MAX_ACTIVE_BURSTS);
          for (const item of evicted) {
            const t = timersRef.current.get(item.id);
            if (t !== undefined) {
              window.clearTimeout(t);
              timersRef.current.delete(item.id);
            }
          }
        }
        return next;
      });

      if (sound) {
        playSound("pop");
      }

      const timer = window.setTimeout(() => {
        timersRef.current.delete(groupId);
        setBursts((prev) => prev.filter((item) => item.id !== groupId));
      }, CLEANUP_MS);
      timersRef.current.set(groupId, timer);
    },
    [colors, count, radius, reduce, sound]
  );

  React.useImperativeHandle(
    ref,
    () => ({
      burst: (point) => spawnBurst(point),
    }),
    [spawnBurst]
  );

  const handleClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    if (!enabled || reduce) return;
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // 键盘触发（detail === 0）或强制居中时从几何中心起爆
    if (event.detail === 0 || origin === "center") {
      spawnBurst({ x: rect.width / 2, y: rect.height / 2 });
    } else {
      spawnBurst({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    }
  };

  return (
    <span
      ref={wrapperRef}
      data-slot="click-burst"
      data-active-bursts={bursts.length}
      className={cn("relative inline-flex touch-manipulation items-center", className)}
      {...tapGuard.handlers}
      onClick={handleClick}
    >
      {children}

      {/* 粒子爆点覆盖层：穿透指针事件、对读屏隐藏 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        {bursts.map((group) => (
          <span
            key={group.id}
            data-slot="click-burst-group"
            style={{ left: group.x, top: group.y }}
            className="absolute"
          >
            {group.particles.map((particle) => (
              <motion.span
                key={particle.id}
                initial={{
                  x: 0,
                  y: 0,
                  scale: 0.4,
                  opacity: 0,
                  rotate: 0,
                }}
                animate={{
                  x: particle.dx,
                  y: particle.dy,
                  scale: [0.4, 1, 0.5],
                  opacity: [0, 1, 0],
                  rotate: particle.rotate,
                }}
                transition={{
                  ...EASE_OUT,
                  duration: 0.6,
                  delay: particle.delay,
                }}
                style={{
                  width: particle.size,
                  height: particle.size,
                  marginLeft: -particle.size / 2,
                  marginTop: -particle.size / 2,
                  color: particle.color,
                }}
                className="absolute left-0 top-0 inline-flex items-center justify-center"
              >
                {particle.kind === "star" ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
                    <path d={STAR_PATH} />
                  </svg>
                ) : (
                  <span className="size-full rounded-full bg-current" />
                )}
              </motion.span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
