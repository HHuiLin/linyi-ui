"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type TeaBrewState = "foam" | "clear" | "ink";

export interface TeaWhiskRippleProps {
  brew?: TeaBrewState;
  onBrewChange?: (next: TeaBrewState) => void;
  viscosity?: number;
  compact?: boolean;
  className?: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

const LOGICAL_SIZE = 240;

const BREW_META: Record<
  TeaBrewState,
  { label: string; cupBg: string; rippleRgb: [number, number, number]; coreTint: string }
> = {
  foam: {
    label: "击拂沫饽",
    cupBg:
      "radial-gradient(circle at 42% 38%, #ECE8DC 0%, #D9D5C6 46%, #888B7C 78%, #22201D 100%)",
    rippleRgb: [255, 253, 246],
    coreTint: "#30332A",
  },
  clear: {
    label: "静盏茶汤",
    cupBg:
      "radial-gradient(circle at 44% 36%, #6B7E68 0%, #3E4F3D 48%, #1E241E 80%, #111110 100%)",
    rippleRgb: [222, 236, 214],
    coreTint: "#E9EEE3",
  },
  ink: {
    label: "墨茶云纹",
    cupBg:
      "radial-gradient(circle at 46% 36%, #3A3732 0%, #201E1C 52%, #131210 82%, #0B0A09 100%)",
    rippleRgb: [232, 224, 206],
    coreTint: "#EFEBE0",
  },
};

const BREW_KEYS: TeaBrewState[] = ["foam", "clear", "ink"];

export function TeaWhiskRipple({
  brew,
  onBrewChange,
  viscosity = 0.7,
  compact = false,
  className,
}: TeaWhiskRippleProps) {
  const uid = React.useId();
  const [internalBrew, setInternalBrew] = React.useState<TeaBrewState>(brew ?? "foam");
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = React.useRef<Ripple[]>([]);
  const lastSpawnRef = React.useRef(0);

  React.useEffect(() => {
    if (brew) setInternalBrew(brew);
  }, [brew]);

  const activeBrew = brew ?? internalBrew;
  const spec = BREW_META[activeBrew];

  const spawnRipple = React.useCallback((x: number, y: number, strength = 1) => {
    ripplesRef.current.push({
      x,
      y,
      r: 6,
      maxR: (58 + Math.random() * 28) * strength,
      alpha: 0.56 * strength,
    });
    if (ripplesRef.current.length > 26) {
      ripplesRef.current.shift();
    }
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const phys = Math.round(LOGICAL_SIZE * dpr);
    if (canvas.width !== phys || canvas.height !== phys) {
      canvas.width = phys;
      canvas.height = phys;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const [rr, rg, rb] = BREW_META[activeBrew].rippleRgb;
    let rafId = 0;
    let inView = true;
    let tabVisible = typeof document === "undefined" ? true : document.visibilityState === "visible";
    let lastTime = performance.now();

    // Seed an initial gentle breathing ripple on state change
    spawnRipple(LOGICAL_SIZE / 2, LOGICAL_SIZE / 2, 0.9);

    const drawFrame = (now: number, stepPhysics: boolean) => {
      const dt = Math.min(48, Math.max(8, now - lastTime)) / 16.667;
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // Soft ambient foam swirl
      const t = now * 0.0005;
      const sx = LOGICAL_SIZE / 2 + Math.cos(t) * 14;
      const sy = LOGICAL_SIZE / 2 + Math.sin(t * 0.8) * 12;
      const amb = ctx.createRadialGradient(sx, sy, 4, sx, sy, 86);
      amb.addColorStop(0, `rgba(${rr}, ${rg}, ${rb}, ${activeBrew === "foam" ? 0.24 : 0.1})`);
      amb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = amb;
      ctx.beginPath();
      ctx.arc(sx, sy, 86, 0, Math.PI * 2);
      ctx.fill();

      const speed = (1.45 - viscosity * 0.72) * dt;
      const decay = Math.pow(0.955 + viscosity * 0.02, dt);
      const next: Ripple[] = [];
      for (const rp of ripplesRef.current) {
        if (stepPhysics) {
          rp.r += speed;
          rp.alpha *= decay;
        }

        if (rp.r < rp.maxR && rp.alpha > 0.015) {
          const grad = ctx.createRadialGradient(
            rp.x,
            rp.y,
            Math.max(1, rp.r - 12),
            rp.x,
            rp.y,
            rp.r + 4
          );
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.68, `rgba(${rr}, ${rg}, ${rb}, ${rp.alpha * 0.7})`);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r + 4, 0, Math.PI * 2);
          ctx.fill();
          next.push(rp);
        }
      }
      ripplesRef.current = next;
    };

    if (reduced) {
      drawFrame(lastTime, false);
      return;
    }

    const tick = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now, true);
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (inView && tabVisible) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io =
      wrap && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            syncLoop();
          })
        : null;
    if (wrap && io) io.observe(wrap);

    const onVisibility = () => {
      tabVisible = document.visibilityState === "visible";
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    syncLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [activeBrew, viscosity, spawnRipple]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>, force = false) => {
    const now = performance.now();
    if (!force && now - lastSpawnRef.current < 85) return;
    lastSpawnRef.current = now;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = ((e.clientX - r.left) / r.width) * LOGICAL_SIZE;
    const y = ((e.clientY - r.top) / r.height) * LOGICAL_SIZE;
    spawnRipple(x, y, force ? 1.2 : 0.8);
  };

  const selectBrew = (next: TeaBrewState) => {
    setInternalBrew(next);
    onBrewChange?.(next);
  };

  return (
    <div ref={wrapRef} className={cn("flex flex-col items-center gap-3 select-none", className)}>
      {/* Jian-ware dark tea bowl rim */}
      <motion.div
        whileTap={{ scale: 0.975 }}
        transition={SPRING_SNAPPY}
        className={cn(
          "relative rounded-full p-2 transition-colors duration-500",
          compact ? "h-[146px] w-[146px]" : "h-[196px] w-[196px]"
        )}
        style={{
          background:
            "radial-gradient(circle at 30% 22%, #3B352F 0%, #1A1816 56%, #0D0C0B 100%)",
          boxShadow:
            "0 18px 34px -16px rgba(0, 0, 0, 0.52), inset 0 1.5px 2px rgba(255, 244, 224, 0.22), inset 0 -4px 10px rgba(0,0,0,0.65)",
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden rounded-full transition-all duration-500"
          style={{
            background: spec.cupBg,
            boxShadow: "inset 0 8px 18px rgba(0, 0, 0, 0.34)",
          }}
        >
          <canvas
            ref={canvasRef}
            width={LOGICAL_SIZE}
            height={LOGICAL_SIZE}
            onPointerDown={(e) => handlePointer(e, true)}
            onPointerMove={(e) => handlePointer(e, false)}
            className="h-full w-full cursor-pointer touch-none"
          />
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-xs tracking-[0.26em] pl-[0.26em] opacity-75"
            style={{ color: spec.coreTint }}
          >
            {spec.label.slice(0, 2)}
          </div>
        </div>
      </motion.div>

      <div className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface p-1 text-[11px]">
        {BREW_KEYS.map((key) => {
          const active = activeBrew === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => selectBrew(key)}
              className={cn(
                "relative rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-colors",
                active ? "text-fg-inverse" : "text-fg-secondary hover:text-fg"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`tea-brew-pill-${uid}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-pill bg-inverse"
                />
              )}
              <span className="relative z-10">{BREW_META[key].label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
