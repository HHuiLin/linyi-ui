"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { useDragGate } from "@/lib/touch";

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
      "radial-gradient(circle at 42% 38%, var(--oriental-tea-whisk-foam-cup-bg-1, #ECE8DC) 0%, var(--oriental-tea-whisk-foam-cup-bg-2, #D9D5C6) 46%, var(--oriental-tea-whisk-foam-cup-bg-3, #888B7C) 78%, var(--oriental-tea-whisk-foam-cup-bg-4, #22201D) 100%)",
    rippleRgb: [255, 253, 246],
    coreTint: "var(--oriental-tea-whisk-foam-core-tint, #30332A)",
  },
  clear: {
    label: "静盏茶汤",
    cupBg:
      "radial-gradient(circle at 44% 36%, var(--oriental-tea-whisk-clear-cup-bg-1, #6B7E68) 0%, var(--oriental-tea-whisk-clear-cup-bg-2, #3E4F3D) 48%, var(--oriental-tea-whisk-clear-cup-bg-3, #1E241E) 80%, var(--oriental-tea-whisk-clear-cup-bg-4, #111110) 100%)",
    rippleRgb: [222, 236, 214],
    coreTint: "var(--oriental-tea-whisk-clear-core-tint, #E9EEE3)",
  },
  ink: {
    label: "墨茶云纹",
    cupBg:
      "radial-gradient(circle at 46% 36%, var(--oriental-tea-whisk-ink-cup-bg-1, #3A3732) 0%, var(--oriental-tea-whisk-ink-cup-bg-2, #201E1C) 52%, var(--oriental-tea-whisk-ink-cup-bg-3, #131210) 82%, var(--oriental-tea-whisk-ink-cup-bg-4, #0B0A09) 100%)",
    rippleRgb: [232, 224, 206],
    coreTint: "var(--oriental-tea-whisk-ink-core-tint, #EFEBE0)",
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
  const [internalBrew, setInternalBrew] = React.useState<TeaBrewState>(brew ?? "foam");
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = React.useRef<Ripple[]>([]);
  const rafRef = React.useRef<number>(0);
  const lastSpawnRef = React.useRef(0);
  const dprRef = React.useRef(1);

  React.useEffect(() => {
    if (brew) setInternalBrew(brew);
  }, [brew]);

  const activeBrew = brew ?? internalBrew;
  const spec = BREW_META[activeBrew];

  const drawFrame = React.useCallback(
    (animateNext: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = dprRef.current;
      const [rr, rg, rb] = BREW_META[activeBrew].rippleRgb;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // Soft central foam luminosity
      const amb = ctx.createRadialGradient(116, 112, 4, 120, 120, 84);
      amb.addColorStop(0, `rgba(${rr}, ${rg}, ${rb}, ${activeBrew === "foam" ? 0.24 : 0.1})`);
      amb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = amb;
      ctx.beginPath();
      ctx.arc(120, 120, 84, 0, Math.PI * 2);
      ctx.fill();

      const speed = 1.45 - viscosity * 0.72;
      const next: Ripple[] = [];
      for (const rp of ripplesRef.current) {
        if (animateNext) {
          rp.r += speed;
          rp.alpha *= 0.955 + viscosity * 0.02;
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
          grad.addColorStop(0.68, `rgba(${rr}, ${rg}, ${rb}, ${rp.alpha * 0.72})`);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r + 4, 0, Math.PI * 2);
          ctx.fill();
          next.push(rp);
        }
      }
      ripplesRef.current = next;

      // On-demand rAF: stop automatically once all ripples settle (0% idle CPU)
      if (animateNext && next.length > 0 && !document.hidden) {
        rafRef.current = requestAnimationFrame(() => drawFrame(true));
      } else {
        rafRef.current = 0;
      }
    },
    [activeBrew, viscosity]
  );

  const ensureLoop = React.useCallback(() => {
    if (rafRef.current) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      drawFrame(false);
      return;
    }
    rafRef.current = requestAnimationFrame(() => drawFrame(true));
  }, [drawFrame]);

  const spawnRipple = React.useCallback(
    (x: number, y: number, strength = 1) => {
      ripplesRef.current.push({
        x,
        y,
        r: 6,
        maxR: (58 + Math.random() * 28) * strength,
        alpha: 0.56 * strength,
      });
      if (ripplesRef.current.length > 24) {
        ripplesRef.current.shift();
      }
      ensureLoop();
    },
    [ensureLoop]
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    const phys = Math.round(LOGICAL_SIZE * dpr);
    if (canvas.width !== phys || canvas.height !== phys) {
      canvas.width = phys;
      canvas.height = phys;
    }

    spawnRipple(120, 120, 0.85);

    const onVisibility = () => {
      if (document.hidden && rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      } else if (!document.hidden && ripplesRef.current.length > 0) {
        ensureLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [activeBrew, viscosity, spawnRipple, ensureLoop]);

  // 触屏上轻点击拂一下；按住 300 毫秒才跟着手指搅，滑过去交给页面滚动
  const gate = useDragGate(canvasRef, "hold");

  const handlePointer = (e: { clientX: number; clientY: number }, force = false) => {
    const now = performance.now();
    if (!force && now - lastSpawnRef.current < 85) return;
    lastSpawnRef.current = now;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * LOGICAL_SIZE;
    const y = ((e.clientY - r.top) / r.height) * LOGICAL_SIZE;
    spawnRipple(x, y, force ? 1.2 : 0.8);
  };

  const selectBrew = (next: TeaBrewState) => {
    setInternalBrew(next);
    onBrewChange?.(next);
  };

  return (
    <div className={cn("flex flex-col items-center gap-3 select-none", className)}>
      <div
        className={cn(
          "relative rounded-full p-2 transition duration-500",
          compact ? "h-[146px] w-[146px]" : "h-[196px] w-[196px]"
        )}
        style={{
          background:
            "radial-gradient(circle at 30% 22%, var(--oriental-tea-whisk-bowl-bg-1, #3B352F) 0%, var(--oriental-tea-whisk-bowl-bg-2, #1A1816) 56%, var(--oriental-tea-whisk-bowl-bg-3, #0D0C0B) 100%)",
          boxShadow:
            "0 18px 34px -16px rgba(0, 0, 0, 0.52), inset 0 1.5px 2px rgba(255, 244, 224, 0.22), inset 0 -4px 10px rgba(0,0,0,0.65)",
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden rounded-full transition duration-500"
          style={{
            background: spec.cupBg,
            boxShadow: "inset 0 8px 18px rgba(0, 0, 0, 0.34)",
          }}
        >
          <canvas
            ref={canvasRef}
            role="button"
            tabIndex={0}
            aria-label={`${spec.label}茶汤涟漪，点击或按空格击拂茶面`}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              gate.down(e, (origin) => handlePointer(origin, true));
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "touch" ? gate.move(e) : true) handlePointer(e, false);
            }}
            onPointerUp={(e) => {
              if (gate.up(e).tap) handlePointer(e, true);
            }}
            onPointerCancel={() => gate.cancel()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                spawnRipple(120, 120, 1.15);
              }
            }}
            className="h-full w-full cursor-pointer touch-manipulation outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent rounded-full"
          />
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-xs tracking-[0.26em] pl-[0.26em] opacity-75"
            style={{ color: spec.coreTint }}
          >
            {spec.label.slice(0, 2)}
          </div>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="茶汤形态"
        className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface p-1 text-[11px]"
      >
        {BREW_KEYS.map((key) => {
          const active = activeBrew === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectBrew(key)}
              className={cn(
                "rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-colors",
                active ? "bg-inverse text-fg-inverse" : "text-fg-secondary hover:text-fg"
              )}
            >
              {BREW_META[key].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
