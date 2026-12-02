"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { isFinePointer } from "@/lib/fine-pointer";

export interface AnodizedMetalCardProps {
  maxTilt?: number;
  sheenOpacity?: number;
  front?: React.ReactNode;
  back?: React.ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  className?: string;
}

export function AnodizedMetalCard({
  maxTilt = 10,
  sheenOpacity = 0.8,
  front,
  back,
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  className,
}: AnodizedMetalCardProps) {
  const [internalFlipped, setInternalFlipped] = React.useState(defaultFlipped);
  // 倾角与高光坐标属于逐帧高频数据：直接写入 CSS 变量，绕过 React 重渲染
  const innerRef = React.useRef<HTMLDivElement>(null);
  const sheenRef = React.useRef<HTMLDivElement>(null);

  const isControlled = flipped !== undefined;
  const isFlipped = isControlled ? flipped : internalFlipped;

  const toggleFlip = () => {
    const next = !isFlipped;
    if (!isControlled) {
      setInternalFlipped(next);
    }
    onFlippedChange?.(next);
  };

  const writeTilt = (rx: number, ry: number, sx: number, sy: number) => {
    const inner = innerRef.current;
    const sheen = sheenRef.current;
    if (inner) {
      inner.style.setProperty("--rx", `${rx.toFixed(1)}deg`);
      inner.style.setProperty("--ry", `${ry.toFixed(1)}deg`);
    }
    if (sheen) {
      sheen.style.setProperty("--sx", `${sx.toFixed(1)}%`);
      sheen.style.setProperty("--sy", `${sy.toFixed(1)}%`);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFinePointer() || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    writeTilt((0.5 - py) * maxTilt * 2, (px - 0.5) * maxTilt * 2, px * 100, py * 100);
  };

  const resetTilt = () => writeTilt(0, 0, 50, 50);

  return (
    <div
      className={cn("metal-scene w-[280px] sm:w-[300px] max-w-full py-2 mx-auto", className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={isFlipped ? "翻转回金属卡正面" : "翻转查看金属卡背面参数"}
        className={cn(
          "metal-card-inner rounded-[16px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          isFlipped && "is-flipped"
        )}
        onClick={toggleFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleFlip();
          }
        }}
        ref={innerRef}
        style={{
          transform: isFlipped
            ? "rotateY(180deg) rotateX(calc(var(--rx, 0deg) * -0.4))"
            : "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        }}
      >
        <div className="metal-face metal-front p-5 flex flex-col justify-between">
          <div ref={sheenRef} className="metal-sheen" style={{ opacity: sheenOpacity }} />
          {front ?? (
            <>
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-mono-num text-[10px] tracking-widest opacity-60">
                  LINYI · 001
                </span>
                <span className="w-2 h-2 rounded-pill bg-accent" />
              </div>
              <div className="relative z-10">
                <div className="text-lg font-semibold tracking-tight">Linyi UI Pass</div>
                <div className="font-serif-ed text-sm opacity-70">Anodized Edition</div>
              </div>
              <div className="relative z-10 flex items-center justify-between text-[11px] opacity-60 font-mono-num">
                <span>点击翻转</span>
                <span>180°</span>
              </div>
            </>
          )}
        </div>

        <div className="metal-face metal-back p-5 flex flex-col justify-between">
          {back ?? (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-black/12">
                <span className="font-mono-num text-[10px] font-semibold">SPECIFICATION</span>
                <span className="font-mono-num text-[10px] opacity-55">2026</span>
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono-num text-xs">
                <div>
                  <span className="opacity-45 block text-[10px]">RADIUS</span>20 / 12 px
                </div>
                <div>
                  <span className="opacity-45 block text-[10px]">BORDER</span>1px 8%
                </div>
                <div>
                  <span className="opacity-45 block text-[10px]">ACCENT</span>
                  {/* verify-registry: allow-hex（规格展示文案） */}#C23B26
                </div>
                <div>
                  <span className="opacity-45 block text-[10px]">TIER</span>Pro
                </div>
              </div>
              <div className="text-[10px] font-mono-num opacity-55 text-right">点击翻回</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
