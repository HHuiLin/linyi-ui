"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type RubbingMethod = "wujin" | "chanyi" | "zhuta";

export interface RubbingRevealProps {
  method?: RubbingMethod;
  onMethodChange?: (next: RubbingMethod) => void;
  brushSize?: number;
  inscription?: string;
  caption?: string;
  compact?: boolean;
  className?: string;
}

const LOGICAL_W = 440;
const LOGICAL_H = 220;

const METHODS: Record<
  RubbingMethod,
  { label: string; rgb: [number, number, number]; alpha: number; chipBg: string; chipFg: string }
> = {
  wujin: { label: "乌金拓", rgb: [22, 20, 18], alpha: 0.44, chipBg: "#1F1C18", chipFg: "#F5F2EA" },
  chanyi: { label: "蝉翼拓", rgb: [54, 49, 43], alpha: 0.22, chipBg: "#8B8275", chipFg: "#FFFFFF" },
  zhuta: { label: "朱拓", rgb: [194, 59, 38], alpha: 0.36, chipBg: "#C23B26", chipFg: "#FFFFFF" },
};

const METHOD_KEYS: RubbingMethod[] = ["wujin", "chanyi", "zhuta"];

export function RubbingReveal({
  method,
  onMethodChange,
  brushSize = 38,
  inscription = "金 石 永 寿",
  caption = "SHANG · ZHOU EPIGRAPHY",
  compact = false,
  className,
}: RubbingRevealProps) {
  const uid = React.useId();
  const [internalMethod, setInternalMethod] = React.useState<RubbingMethod>(method ?? "wujin");
  const [progress, setProgress] = React.useState(24);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const maskRef = React.useRef<HTMLCanvasElement | null>(null);
  const scratchRef = React.useRef<HTMLCanvasElement | null>(null);
  const dprRef = React.useRef<number>(1);
  const rubbingRef = React.useRef(false);
  const strokesRef = React.useRef(0);
  const pendingPointsRef = React.useRef<Array<{ x: number; y: number }>>([]);
  const rafRef = React.useRef<number>(0);

  React.useEffect(() => {
    if (method) setInternalMethod(method);
  }, [method]);

  const activeMethod = method ?? internalMethod;

  const ensureRetinaSurfaces = React.useCallback(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    const physW = Math.round(LOGICAL_W * dpr);
    const physH = Math.round(LOGICAL_H * dpr);

    const canvas = canvasRef.current;
    if (canvas && (canvas.width !== physW || canvas.height !== physH)) {
      canvas.width = physW;
      canvas.height = physH;
    }

    if (!scratchRef.current) {
      scratchRef.current = document.createElement("canvas");
    }
    if (scratchRef.current.width !== physW || scratchRef.current.height !== physH) {
      scratchRef.current.width = physW;
      scratchRef.current.height = physH;
    }

    const mask = maskRef.current ?? document.createElement("canvas");
    mask.width = physW;
    mask.height = physH;
    const mctx = mask.getContext("2d");
    if (mctx) {
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      mctx.fillStyle = "#000000";
      mctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Carved intaglio characters remain paper-white while stone face takes ink
      mctx.globalCompositeOperation = "destination-out";
      mctx.font = '600 42px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
      mctx.textAlign = "center";
      mctx.textBaseline = "middle";
      mctx.fillText(inscription, LOGICAL_W / 2, 96);

      mctx.font = "500 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      mctx.fillText(caption, LOGICAL_W / 2, 148);
      mctx.globalCompositeOperation = "source-over";
      maskRef.current = mask;
    }
    return dpr;
  }, [inscription, caption]);

  const dabAt = React.useCallback(
    (x: number, y: number, currentMethod: RubbingMethod, radius: number) => {
      const canvas = canvasRef.current;
      const mask = maskRef.current;
      const tmp = scratchRef.current;
      if (!canvas || !mask || !tmp) return;
      const ctx = canvas.getContext("2d");
      const tctx = tmp.getContext("2d");
      if (!ctx || !tctx) return;

      const dpr = dprRef.current;
      const spec = METHODS[currentMethod];

      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.clearRect(0, 0, tmp.width, tmp.height);
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.globalCompositeOperation = "source-over";

      // Multi-lobe organic silk dabber footprint (avoids flat circular stamp)
      for (let i = 0; i < 3; i++) {
        const ox = Math.sin(x * 0.13 + i * 2.1) * radius * 0.24;
        const oy = Math.cos(y * 0.17 + i * 1.7) * radius * 0.24;
        const r = radius * (0.78 + i * 0.14);
        const grad = tctx.createRadialGradient(x + ox, y + oy, r * 0.12, x + ox, y + oy, r);
        grad.addColorStop(0, `rgba(${spec.rgb[0]}, ${spec.rgb[1]}, ${spec.rgb[2]}, ${spec.alpha})`);
        grad.addColorStop(
          0.62,
          `rgba(${spec.rgb[0]}, ${spec.rgb[1]}, ${spec.rgb[2]}, ${spec.alpha * 0.45})`
        );
        grad.addColorStop(1, "rgba(0,0,0,0)");
        tctx.fillStyle = grad;
        tctx.beginPath();
        tctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        tctx.fill();
      }

      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.globalCompositeOperation = "destination-in";
      tctx.drawImage(mask, 0, 0);
      tctx.globalCompositeOperation = "source-over";

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(tmp, 0, 0);
    },
    []
  );

  const seedPreview = React.useCallback(
    (m: RubbingMethod) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pts = [
        [152, 96],
        [198, 92],
        [244, 100],
        [288, 96],
      ];
      for (const [px, py] of pts) {
        dabAt(px, py, m, brushSize);
      }
      strokesRef.current = 4;
      setProgress(26);
    },
    [brushSize, dabAt]
  );

  React.useEffect(() => {
    ensureRetinaSurfaces();
    seedPreview(activeMethod);
  }, [ensureRetinaSurfaces, seedPreview, activeMethod]);

  React.useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const toLogicalPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return { x: 0, y: 0 };
    return {
      x: ((e.clientX - r.left) / r.width) * LOGICAL_W,
      y: ((e.clientY - r.top) / r.height) * LOGICAL_H,
    };
  };

  const flushPendingDabs = React.useCallback(() => {
    rafRef.current = 0;
    const pts = pendingPointsRef.current;
    if (!pts.length) return;
    const batch = pts.splice(0, pts.length);
    // Coalesce densely packed move samples to at most 2 dabs per frame for crisp 60fps interaction
    const step = Math.max(1, Math.floor(batch.length / 2));
    let count = 0;
    for (let i = 0; i < batch.length; i += step) {
      dabAt(batch[i].x, batch[i].y, activeMethod, brushSize);
      count += 1;
    }
    strokesRef.current += count;
    if (strokesRef.current % 3 === 0) {
      setProgress((prev) => Math.min(100, prev + 2));
    }
  }, [activeMethod, brushSize, dabAt]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    rubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toLogicalPoint(e);
    dabAt(p.x, p.y, activeMethod, brushSize);
    strokesRef.current += 1;
    setProgress((prev) => Math.min(100, prev + 3));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!rubbingRef.current) return;
    pendingPointsRef.current.push(toLogicalPoint(e));
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(flushPendingDabs);
    }
  };

  const handlePointerUp = () => {
    rubbingRef.current = false;
    pendingPointsRef.current.length = 0;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  };

  const revealAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let x = 24; x <= 416; x += 34) {
      for (let y = 26; y <= 194; y += 32) {
        dabAt(x, y, activeMethod, brushSize * 1.15);
      }
    }
    setProgress(100);
  };

  const resetPaper = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokesRef.current = 0;
    setProgress(0);
  };

  const selectMethod = (next: RubbingMethod) => {
    setInternalMethod(next);
    onMethodChange?.(next);
  };

  return (
    <div className={cn("w-full space-y-2.5", compact ? "max-w-[272px]" : "max-w-[460px]", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-[16px] border border-line-strong select-none",
          compact ? "h-[146px]" : "h-[214px]"
        )}
        style={{
          background:
            "radial-gradient(120% 100% at 30% 15%, #FAF7F0 0%, #EFEAE0 60%, #E5DFD2 100%)",
          boxShadow: "inset 0 2px 6px rgba(48, 38, 24, 0.08)",
        }}
      >
        {/* Subtle embossed stone relief guide before ink is applied */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div
            className={cn("font-serif font-semibold tracking-[0.26em] pl-[0.26em]", compact ? "text-lg" : "text-2xl")}
            style={{ color: "rgba(92, 82, 68, 0.14)", textShadow: "0 1px 0 rgba(255,255,255,0.75)" }}
          >
            {inscription}
          </div>
          {!compact && (
            <div className="mt-2 font-mono-num text-[10px] tracking-[0.18em]" style={{ color: "rgba(92, 82, 68, 0.34)" }}>
              按住宣纸涂抹拓印 · {progress}%
            </div>
          )}
        </div>

        <canvas
          ref={canvasRef}
          width={LOGICAL_W}
          height={LOGICAL_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 h-full w-full touch-none cursor-crosshair"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-pill border border-line bg-surface px-2 py-1.5 text-[11px]">
        <div className="flex items-center gap-1">
          {METHOD_KEYS.map((key) => {
            const m = METHODS[key];
            const active = activeMethod === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectMethod(key)}
                className="relative rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-colors"
                style={{
                  color: active ? m.chipFg : "var(--fg-secondary)",
                }}
              >
                {active && (
                  <motion.span
                    layoutId={`rubbing-method-pill-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill"
                    style={{ background: m.chipBg }}
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pr-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={revealAll}
            className="cursor-pointer font-medium text-accent hover:underline"
          >
            全拓
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={resetPaper}
            className="cursor-pointer text-fg-muted hover:text-fg"
          >
            重铺
          </motion.button>
        </div>
      </div>
    </div>
  );
}
