"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { useDragGate } from "@/lib/touch";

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
  wujin: { label: "乌金拓", rgb: [22, 20, 18], alpha: 0.44, chipBg: "var(--oriental-rubbing-wujin-chip-bg, #1F1C18)", chipFg: "var(--oriental-rubbing-wujin-chip-fg, #F5F2EA)" },
  chanyi: { label: "蝉翼拓", rgb: [54, 49, 43], alpha: 0.22, chipBg: "var(--oriental-rubbing-chanyi-chip-bg, #8B8275)", chipFg: "var(--oriental-rubbing-chanyi-chip-fg, #FFFFFF)" },
  zhuta: { label: "朱拓", rgb: [184, 51, 34], alpha: 0.36, chipBg: "var(--oriental-rubbing-zhuta-chip-bg, #B83322)", chipFg: "var(--oriental-rubbing-zhuta-chip-fg, #FFFFFF)" },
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
  const [internalMethod, setInternalMethod] = React.useState<RubbingMethod>(method ?? "wujin");
  const [progress, setProgress] = React.useState(26);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const maskRef = React.useRef<HTMLCanvasElement | null>(null);
  const scratchRef = React.useRef<HTMLCanvasElement | null>(null);
  const dprRef = React.useRef<number>(1);
  const rubbingRef = React.useRef(false);
  const strokesRef = React.useRef(0);

  React.useEffect(() => {
    if (method) setInternalMethod(method);
  }, [method]);

  const activeMethod = method ?? internalMethod;

  const setupSurfaces = React.useCallback(() => {
    if (typeof document === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;

    const physW = Math.round(LOGICAL_W * dpr);
    const physH = Math.round(LOGICAL_H * dpr);

    if (canvas.width !== physW || canvas.height !== physH) {
      canvas.width = physW;
      canvas.height = physH;
    }

    const mask = maskRef.current ?? document.createElement("canvas");
    mask.width = physW;
    mask.height = physH;
    const mctx = mask.getContext("2d");
    if (mctx) {
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      mctx.fillStyle = "#000000"; // verify-registry: allow-hex 遮罩画布只取透明度通道，纯黑为算法常量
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
    }
    maskRef.current = mask;

    const scratch = scratchRef.current ?? document.createElement("canvas");
    scratch.width = physW;
    scratch.height = physH;
    scratchRef.current = scratch;
  }, [inscription, caption]);

  const dabAt = React.useCallback(
    (x: number, y: number, currentMethod: RubbingMethod, radius: number) => {
      const canvas = canvasRef.current;
      const mask = maskRef.current;
      const scratch = scratchRef.current;
      if (!canvas || !mask || !scratch) return;
      const ctx = canvas.getContext("2d");
      const tctx = scratch.getContext("2d");
      if (!ctx || !tctx) return;

      const dpr = dprRef.current;
      const spec = METHODS[currentMethod];

      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.globalCompositeOperation = "source-over";
      tctx.clearRect(0, 0, scratch.width, scratch.height);
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Multi-lobe organic silk dabber footprint (reuses scratch canvas, zero per-frame allocation)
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

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scratch, 0, 0);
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
    setupSurfaces();
    seedPreview(activeMethod);
  }, [setupSurfaces, seedPreview, activeMethod]);

  const toLogicalPoint = (e: { clientX: number; clientY: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * LOGICAL_W,
      y: ((e.clientY - r.top) / r.height) * LOGICAL_H,
    };
  };

  // 触屏上按住宣纸 300 毫秒才开始拓，滑过去交给页面滚动；轻点一下拓一笔
  const gate = useDragGate(canvasRef, "hold");

  const dabPoint = (point: { clientX: number; clientY: number }) => {
    const p = toLogicalPoint(point);
    dabAt(p.x, p.y, activeMethod, brushSize);
    strokesRef.current += 1;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const canvas = e.currentTarget;
    gate.down(e, (origin) => {
      rubbingRef.current = true;
      try {
        canvas.setPointerCapture(origin.pointerId);
      } catch {
        // 指针已结束时不处理
      }
      dabPoint(origin);
      setProgress((prev) => Math.min(100, prev + 3));
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!gate.move(e) || !rubbingRef.current) return;
    dabPoint(e);
    if (strokesRef.current % 3 === 0) {
      setProgress((prev) => Math.min(100, prev + 2));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { tap } = gate.up(e);
    rubbingRef.current = false;
    if (tap) {
      dabPoint(e);
      setProgress((prev) => Math.min(100, prev + 3));
    }
  };

  const handlePointerCancel = () => {
    gate.cancel();
    rubbingRef.current = false;
  };

  const revealAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let x = 24; x <= LOGICAL_W - 24; x += 34) {
      for (let y = 26; y <= LOGICAL_H - 26; y += 32) {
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
            "radial-gradient(120% 100% at 30% 15%, var(--oriental-rubbing-stone-bg-1, #FAF7F0) 0%, var(--oriental-rubbing-stone-bg-2, #EFEAE0) 60%, var(--oriental-rubbing-stone-bg-3, #E5DFD2) 100%)",
          boxShadow: "inset 0 2px 6px rgba(48, 38, 24, 0.08)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div
            className={cn(
              "font-serif font-semibold tracking-[0.26em] pl-[0.26em]",
              compact ? "text-lg" : "text-2xl"
            )}
            style={{ color: "rgba(92, 82, 68, 0.14)", textShadow: "0 1px 0 rgba(255,255,255,0.75)" }}
          >
            {inscription}
          </div>
          {!compact && (
            <div
              className="mt-2 font-mono-num text-[10px] tracking-[0.18em]"
              style={{ color: "rgba(92, 82, 68, 0.34)" }}
            >
              按住宣纸涂抹拓印 · {progress}%
            </div>
          )}
        </div>

        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${inscription} 拓片画布，当前拓印进度 ${progress}%`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="relative z-10 h-full w-full touch-manipulation cursor-crosshair"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-pill border border-line bg-surface px-2 py-1.5 text-[11px]">
        <div role="tablist" aria-label="拓法选择" className="flex items-center gap-1">
          {METHOD_KEYS.map((key) => {
            const m = METHODS[key];
            const active = activeMethod === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectMethod(key)}
                className="rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-opacity"
                style={{
                  background: active ? m.chipBg : "var(--bg-well)",
                  color: active ? m.chipFg : "var(--fg-secondary)",
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pr-1">
          <button
            type="button"
            onClick={revealAll}
            className="cursor-pointer font-medium text-accent hover:underline"
          >
            全拓
          </button>
          <button
            type="button"
            onClick={resetPaper}
            className="cursor-pointer text-fg-muted hover:text-fg"
          >
            重铺
          </button>
        </div>
      </div>
    </div>
  );
}
