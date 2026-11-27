"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH, SPRING_SNAPPY } from "@/lib/motion";

export type SilkFabric = "raw" | "rosy" | "ink" | "indigo";

export interface SilkBrocadeCardProps {
  fabric?: SilkFabric;
  onFabricChange?: (next: SilkFabric) => void;
  anisotropy?: number;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

const SILK_STYLES: Record<
  SilkFabric,
  { label: string; base: string; warp: string; weft: string; fg: string; fgSub: string; border: string }
> = {
  raw: {
    label: "素绢本白",
    base: "linear-gradient(150deg, #FBF9F3 0%, #EFEBE0 56%, #E5DFD2 100%)",
    warp: "rgba(255, 255, 255, 0.72)",
    weft: "rgba(208, 190, 154, 0.32)",
    fg: "#231F1A",
    fgSub: "rgba(35, 31, 26, 0.64)",
    border: "rgba(104, 88, 62, 0.22)",
  },
  rosy: {
    label: "烟霞藕荷",
    base: "linear-gradient(150deg, #EFE3DD 0%, #DFCBC2 56%, #CEB7AC 100%)",
    warp: "rgba(255, 245, 240, 0.62)",
    weft: "rgba(184, 118, 102, 0.28)",
    fg: "#2F201D",
    fgSub: "rgba(47, 32, 29, 0.68)",
    border: "rgba(138, 86, 74, 0.26)",
  },
  ink: {
    label: "墨绫暗纹",
    base: "linear-gradient(150deg, #272523 0%, #191816 56%, #11100F 100%)",
    warp: "rgba(242, 232, 212, 0.24)",
    weft: "rgba(194, 166, 118, 0.20)",
    fg: "#F3EFE6",
    fgSub: "rgba(243, 239, 230, 0.64)",
    border: "rgba(232, 214, 178, 0.22)",
  },
  indigo: {
    label: "黛青织锦",
    base: "linear-gradient(150deg, #243440 0%, #17232C 56%, #101920 100%)",
    warp: "rgba(196, 224, 232, 0.28)",
    weft: "rgba(218, 194, 146, 0.22)",
    fg: "#EFF4F6",
    fgSub: "rgba(239, 244, 246, 0.66)",
    border: "rgba(186, 210, 220, 0.24)",
  },
};

const FABRIC_KEYS: SilkFabric[] = ["raw", "rosy", "ink", "indigo"];

export function SilkBrocadeCard({
  fabric,
  onFabricChange,
  anisotropy = 0.8,
  title = "江南素绢 · 经纬织造",
  subtitle = "SUZHOU SILK WEAVE",
  compact = false,
  className,
}: SilkBrocadeCardProps) {
  const uid = React.useId();
  const [internalFabric, setInternalFabric] = React.useState<SilkFabric>(fabric ?? "raw");
  const [pos, setPos] = React.useState({ x: 35, y: 40, rx: 0, ry: 0, active: false });

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, SPRING_SMOOTH);
  const rotateY = useSpring(rawRy, SPRING_SMOOTH);

  React.useEffect(() => {
    if (fabric) setInternalFabric(fabric);
  }, [fabric]);

  const activeFabric = fabric ?? internalFabric;
  const st = SILK_STYLES[activeFabric];

  const selectFabric = (next: SilkFabric) => {
    setInternalFabric(next);
    onFabricChange?.(next);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const nextRx = (0.5 - py) * 10;
    const nextRy = (px - 0.5) * 10;
    rawRx.set(nextRx);
    rawRy.set(nextRy);
    setPos({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      rx: nextRx,
      ry: nextRy,
      active: true,
    });
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setPos((p) => ({ ...p, rx: 0, ry: 0, active: false }));
  };

  return (
    <div className={cn("w-full space-y-2.5 select-none", compact ? "max-w-[272px]" : "max-w-[440px]", className)}>
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className={cn(
          "relative overflow-hidden rounded-[18px] transition-[background,color] duration-500",
          compact ? "h-[146px] p-4" : "h-[196px] p-6",
          "flex flex-col justify-between"
        )}
        style={{
          background: st.base,
          color: st.fg,
          border: `1px solid ${st.border}`,
          transformPerspective: 820,
          rotateX,
          rotateY,
          boxShadow: "0 18px 34px -20px rgba(24, 20, 14, 0.38), inset 0 1px 0 rgba(255,255,255,0.45)",
        }}
      >
        {/* Micro cross-hatched silk weave texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(128,116,96,0.06) 0px, rgba(128,116,96,0.06) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(128,116,96,0.05) 0px, rgba(128,116,96,0.05) 1px, transparent 1px, transparent 3px)",
          }}
        />

        {/* Warp axis anisotropic silk sheen band */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: (pos.active ? 1 : 0.45) * anisotropy,
            background: `linear-gradient(${90 + pos.ry * 2.5}deg, transparent ${Math.max(0, pos.x - 32)}%, ${st.warp} ${pos.x}%, transparent ${Math.min(100, pos.x + 32)}%)`,
          }}
        />

        {/* Weft axis orthogonal silk sheen band */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: (pos.active ? 0.9 : 0.35) * anisotropy,
            background: `linear-gradient(${180 + pos.rx * 2.5}deg, transparent ${Math.max(0, pos.y - 34)}%, ${st.weft} ${pos.y}%, transparent ${Math.min(100, pos.y + 34)}%)`,
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono-num text-[10px] tracking-[0.18em]" style={{ color: st.fgSub }}>
            {subtitle}
          </span>
          <span className="font-serif text-xs">{st.label}</span>
        </div>

        <div className="relative z-10 space-y-1">
          <div className={cn("font-serif font-medium tracking-wide", compact ? "text-sm" : "text-lg")}>
            {title}
          </div>
          {!compact && (
            <div className="font-mono-num text-[11px]" style={{ color: st.fgSub }}>
              WARP {pos.x}% · WEFT {pos.y}% · 丝绸各向异性折光
            </div>
          )}
        </div>
      </motion.div>

      <div className="flex items-center justify-between rounded-pill border border-line bg-surface p-1 text-[11px]">
        <div className="flex items-center gap-1">
          {FABRIC_KEYS.map((key) => {
            const active = activeFabric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectFabric(key)}
                className={cn(
                  "relative rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-colors",
                  active ? "text-fg-inverse" : "text-fg-secondary hover:text-fg"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`silk-fabric-pill-${uid}`}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill bg-inverse"
                  />
                )}
                <span className="relative z-10">{SILK_STYLES[key].label.slice(0, 2)}</span>
              </button>
            );
          })}
        </div>
        {!compact && <span className="font-mono-num text-[10px] pr-2 text-fg-muted">经纬双光</span>}
      </div>
    </div>
  );
}
