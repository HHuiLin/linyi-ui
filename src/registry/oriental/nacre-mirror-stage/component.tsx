"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SMOOTH, SPRING_SNAPPY } from "@/lib/motion";
import { isFinePointer } from "@/lib/touch";

export type NacreTone = "celadon" | "indigo" | "champagne";

export interface NacreMirrorStageProps {
  iridescence?: NacreTone;
  intensity?: number;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

const NACRE_PALETTES: Record<NacreTone, { stops: string; rim: string; name: string }> = {
  celadon: {
    stops:
      "rgba(154, 218, 206, 0.44) 0%, rgba(126, 152, 212, 0.24) 34%, rgba(224, 194, 142, 0.22) 60%, transparent 82%",
    rim: "rgba(208, 182, 134, 0.56)",
    name: "青碧螺钿",
  },
  indigo: {
    stops:
      "rgba(148, 142, 224, 0.42) 0%, rgba(112, 194, 208, 0.24) 36%, rgba(212, 156, 186, 0.20) 62%, transparent 84%",
    rim: "rgba(186, 192, 224, 0.50)",
    name: "靛紫夜光",
  },
  champagne: {
    stops:
      "rgba(236, 208, 154, 0.44) 0%, rgba(168, 210, 196, 0.24) 38%, rgba(214, 152, 132, 0.18) 64%, transparent 84%",
    rim: "rgba(226, 196, 140, 0.62)",
    name: "暖金贝母",
  },
};

const MIRROR_PATH =
  "M100 10 C117 10 128 21 136 29 C145 25 161 27 171 40 C181 52 177 67 173 77 C185 85 190 94 190 100 C190 117 179 128 171 136 C175 145 173 161 160 171 C148 181 133 177 123 173 C115 185 106 190 100 190 C83 190 72 179 64 171 C55 175 39 173 29 160 C19 148 23 133 27 123 C15 115 10 106 10 100 C10 83 21 72 29 64 C25 55 27 39 40 29 C52 19 67 23 77 27 C85 15 94 10 100 10 Z";

export function NacreMirrorStage({
  iridescence = "celadon",
  intensity = 0.8,
  title = "螺钿",
  subtitle = "TANG · NACRE",
  compact = false,
  className,
}: NacreMirrorStageProps) {
  // 贝母光晕坐标属于逐帧高频数据：SVG 渐变中心直接写入属性，
  // 反向高光层用 MotionValue 直驱 transform 与 opacity，均绕过 React 重渲染
  const fieldRef = React.useRef<SVGRadialGradientElement>(null);
  const glintX = useMotionValue(42);
  const glintY = useMotionValue(36);
  const glintOpacity = useMotionValue(0.45 * intensity);
  const counterTx = useTransform(glintX, (v) => `${50 - v}%`);
  const counterTy = useTransform(glintY, (v) => `${50 - v}%`);

  React.useEffect(() => {
    glintOpacity.set(0.45 * intensity);
  }, [intensity, glintOpacity]);
  const uid = React.useId().replace(/:/g, "");
  const reduce = !!useReducedMotion();
  const tone = NACRE_PALETTES[iridescence];

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, SPRING_SMOOTH);
  const rotateY = useSpring(rawRy, SPRING_SMOOTH);

  const writeGlint = (gx: number, gy: number) => {
    glintX.set(gx);
    glintY.set(gy);
    const field = fieldRef.current;
    if (field) {
      field.setAttribute("cx", `${gx.toFixed(1)}%`);
      field.setAttribute("cy", `${gy.toFixed(1)}%`);
    }
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || !isFinePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rawRx.set((0.5 - py) * 16);
    rawRy.set((px - 0.5) * 16);
    writeGlint(px * 100, py * 100);
    glintOpacity.set(0.85 * intensity);
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    writeGlint(42, 36);
    glintOpacity.set(0.45 * intensity);
  };

  return (
    <div className={cn("flex flex-col items-center gap-2.5 select-none", className)}>
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileTap={reduce ? undefined : { scale: 0.97 }}
        transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
        className={cn(
          "relative flex items-center justify-center cursor-pointer",
          compact ? "h-[154px] w-[154px]" : "h-[214px] w-[214px]"
        )}
        style={{
          transformPerspective: 720,
          rotateX,
          rotateY,
        }}
      >
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.34)]">
          <defs>
            <clipPath id={`tang-mirror-${uid}`}>
              <path d={MIRROR_PATH} />
            </clipPath>
            <radialGradient id={`lacquer-depth-${uid}`} cx="38%" cy="28%" r="74%">
              <stop offset="0%" style={{ stopColor: "var(--oriental-nacre-lacquer-1, #2A272A)" }} />
              <stop offset="56%" style={{ stopColor: "var(--oriental-nacre-lacquer-2, #151417)" }} />
              <stop offset="100%" style={{ stopColor: "var(--oriental-nacre-lacquer-3, #0C0B0D)" }} />
            </radialGradient>
            <radialGradient ref={fieldRef} id={`nacre-field-${uid}`} cx="42%" cy="36%" r="58%">
              <stop
                offset="0%"
                style={{ stopColor: iridescence === "champagne" ? "var(--oriental-nacre-champagne-core, #EED09B)" : iridescence === "indigo" ? "var(--oriental-nacre-indigo-core, #9C96E4)" : "var(--oriental-nacre-celadon-core, #9CDCD0)" }}
                stopOpacity={0.42 * intensity}
              />
              <stop
                offset="44%"
                style={{ stopColor: iridescence === "champagne" ? "var(--oriental-nacre-champagne-mid, #9CD1C2)" : "var(--oriental-nacre-mid, #7E98D4)" }}
                stopOpacity={0.2 * intensity}
              />
              <stop offset="76%" style={{ stopColor: "var(--oriental-nacre-field-gold, #DCBC86)" }} stopOpacity={0.14 * intensity} />
              <stop offset="100%" style={{ stopColor: "var(--oriental-nacre-field-edge, #000000)" }} stopOpacity="0" />
            </radialGradient>
          </defs>

          <g clipPath={`url(#tang-mirror-${uid})`}>
            <rect width="200" height="200" fill={`url(#lacquer-depth-${uid})`} />
            <rect width="200" height="200" fill={`url(#nacre-field-${uid})`} />
            {/* Concave recessed mirror dome soft ring */}
            <circle cx="100" cy="100" r="62" fill="none" stroke={tone.rim} strokeWidth="0.7" opacity="0.4" />
            <circle cx="100" cy="100" r="40" fill="rgba(255,255,255,0.025)" stroke={tone.rim} strokeWidth="0.6" opacity="0.35" />
          </g>

          <path d={MIRROR_PATH} fill="none" stroke={tone.rim} strokeWidth="1.25" />
        </svg>

        {/* Secondary counter-shifting mother-of-pearl specular */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 overflow-hidden rounded-full transition-opacity duration-300"
          style={{ opacity: glintOpacity }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              x: counterTx,
              y: counterTy,
              background: `radial-gradient(circle 72px at 50% 50%, ${tone.stops})`,
            }}
          />
        </motion.div>

        <div className="relative z-10 text-center text-[color:var(--oriental-nacre-fg,#F3EFE6)] pointer-events-none">
          <div className={cn("font-serif tracking-[0.26em] pl-[0.26em]", compact ? "text-base" : "text-xl")}>
            {title}
          </div>
          <div className="mt-1 font-mono-num text-[9px] tracking-[0.2em] opacity-65">
            {subtitle}
          </div>
        </div>
      </motion.div>

      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          {tone.name} · 移动指针折射贝母光晕
        </span>
      )}
    </div>
  );
}
