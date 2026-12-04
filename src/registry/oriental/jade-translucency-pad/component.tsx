"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { capturePointer, useDragGate } from "@/lib/touch";
import { INSTANT_TRANSITION, SPRING_SNAPPY, SPRING_SMOOTH } from "@/lib/motion";

export type JadeVariety = "mutton" | "spinach" | "inkjade";

export interface JadeTranslucencyPadProps {
  jade?: JadeVariety;
  onJadeChange?: (next: JadeVariety) => void;
  translucency?: number;
  value?: number;
  onValueChange?: (val: number) => void;
  compact?: boolean;
  className?: string;
}

const JADE_STYLES: Record<
  JadeVariety,
  { label: string; bodyBg: string; subGlow: string; pressGlow: string; fg: string; fgSub: string; rim: string }
> = {
  mutton: {
    label: "羊脂白玉",
    bodyBg:
      "radial-gradient(125% 100% at 30% 18%, var(--oriental-jade-pad-mutton-body-bg-1, #FFFDF8) 0%, var(--oriental-jade-mutton, #F2EFE6) 54%, var(--oriental-jade-pad-mutton-body-bg-3, #E3DFD3) 100%)",
    subGlow: "rgba(255, 224, 168, 0.56)",
    pressGlow: "rgba(246, 198, 120, 0.72)",
    fg: "var(--ink-1, #28241E)",
    fgSub: "rgba(40, 36, 30, 0.62)",
    rim: "inset 0 0 0 1px rgba(120, 112, 96, 0.2), inset 0 4px 10px rgba(255, 255, 255, 0.92), inset 0 -10px 22px rgba(132, 122, 100, 0.14)",
  },
  spinach: {
    label: "和田碧玉",
    bodyBg:
      "radial-gradient(125% 100% at 28% 18%, var(--oriental-jade-pad-spinach-body-bg-1, #4F7D6A) 0%, var(--oriental-jade-spinach, #2D5346) 56%, var(--oriental-jade-pad-spinach-body-bg-3, #1B362D) 100%)",
    subGlow: "rgba(136, 224, 186, 0.44)",
    pressGlow: "rgba(164, 244, 206, 0.62)",
    fg: "var(--oriental-jade-pad-spinach-fg, #EEF5F1)",
    fgSub: "rgba(238, 245, 241, 0.72)",
    rim: "inset 0 0 0 1px rgba(164, 224, 196, 0.24), inset 0 3px 8px rgba(212, 255, 234, 0.26), inset 0 -12px 24px rgba(10, 24, 19, 0.55)",
  },
  inkjade: {
    label: "青花墨玉",
    bodyBg:
      "radial-gradient(125% 100% at 26% 18%, var(--oriental-jade-pad-inkjade-body-bg-1, #343635) 0%, var(--oriental-jade-pad-inkjade-body-bg-2, #1F2120) 56%, var(--oriental-jade-pad-inkjade-body-bg-3, #121312) 100%)",
    subGlow: "rgba(206, 218, 212, 0.30)",
    pressGlow: "rgba(236, 226, 198, 0.44)",
    fg: "var(--oriental-jade-pad-inkjade-fg, #F2F0EA)",
    fgSub: "rgba(242, 240, 234, 0.66)",
    rim: "inset 0 0 0 1px rgba(232, 228, 218, 0.16), inset 0 2px 6px rgba(255, 255, 255, 0.14), inset 0 -12px 24px rgba(0, 0, 0, 0.68)",
  },
};

const JADE_KEYS: JadeVariety[] = ["mutton", "spinach", "inkjade"];

export function JadeTranslucencyPad({
  jade,
  onJadeChange,
  translucency = 0.8,
  value,
  onValueChange,
  compact = false,
  className,
}: JadeTranslucencyPadProps) {
  const uid = React.useId();
  const reduce = !!useReducedMotion();
  const [internalJade, setInternalJade] = React.useState<JadeVariety>(jade ?? "mutton");
  const [internalVal, setInternalVal] = React.useState<number>(value ?? 64);
  // 按压与悬停只在离散时刻切换；探针坐标属于逐帧高频数据，用 MotionValue 直驱 transform
  const [pressed, setPressed] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const probeX = useMotionValue(64);
  const probeY = useMotionValue(50);
  const probeTx = useTransform(probeX, (v) => `${v - 50}%`);
  const probeTy = useTransform(probeY, (v) => `${v - 50}%`);

  React.useEffect(() => {
    if (jade) setInternalJade(jade);
  }, [jade]);

  const activeJade = jade ?? internalJade;
  const currentVal = value ?? internalVal;
  const st = JADE_STYLES[activeJade];

  const commitValue = (next: number) => {
    if (next === currentVal) return;
    setInternalVal(next);
    onValueChange?.(next);
  };

  const padRef = React.useRef<HTMLDivElement>(null);
  const gate = useDragGate(padRef, "x");

  const updateFromPointer = (e: React.PointerEvent<HTMLDivElement>, isPressed: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    probeX.set(px * 100);
    probeY.set(py * 100);
    if (!hovered) setHovered(true);
    // 数值按整数刻度提交，未跨刻度时不触发重渲染与外部回调
    if (isPressed) commitValue(Math.round(px * 100));
  };

  const selectJade = (next: JadeVariety) => {
    setInternalJade(next);
    onJadeChange?.(next);
  };

  return (
    <div className={cn("w-full space-y-2.5 select-none", compact ? "max-w-[272px]" : "max-w-[420px]", className)}>
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label="和田玉透光调节盘"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={currentVal}
        animate={{ scale: pressed && !reduce ? 0.986 : 1 }}
        transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            commitValue(Math.min(100, currentVal + 5));
          } else if (e.key === "ArrowLeft") {
            commitValue(Math.max(0, currentVal - 5));
          }
        }}
        ref={padRef}
        // 触屏横着拖才调透光，竖着滑过去交给页面滚动；轻点一下跳到那一点
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const pad = e.currentTarget;
          gate.down(e, () => {
            capturePointer(pad, e.pointerId, true);
            setPressed(true);
            updateFromPointer(e, true);
          });
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "touch") updateFromPointer(e, pressed);
          else if (gate.move(e)) updateFromPointer(e, true);
        }}
        onPointerUp={(e) => {
          if (gate.up(e).tap) updateFromPointer(e, true);
          setPressed(false);
        }}
        onPointerCancel={() => {
          gate.cancel();
          setPressed(false);
          setHovered(false);
        }}
        onPointerLeave={() => {
          setPressed(false);
          setHovered(false);
        }}
        className={cn(
          "relative overflow-hidden rounded-[26px] cursor-ew-resize touch-pan-y transition-[background,box-shadow,color] duration-500 outline-none focus-visible:ring-2 focus-visible:ring-accent",
          compact ? "h-[146px] p-4" : "h-[188px] p-5",
          "flex flex-col justify-between"
        )}
        style={{
          background: st.bodyBg,
          color: st.fg,
          boxShadow: `${st.rim}, 0 18px 34px -18px rgba(24, 22, 18, 0.36)`,
        }}
      >
        {/* Internal backlit subsurface glow (expands on press like shining light into jade) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            x: probeTx,
            y: probeTy,
            opacity: (pressed ? 1 : hovered ? 0.68 : 0.42) * translucency,
            background: `radial-gradient(circle ${pressed ? 165 : 120}px at 50% 50%, ${
              pressed ? st.pressGlow : st.subGlow
            } 0%, transparent 72%)`,
          }}
        />

        {/* Continuous internal luminance fill proportional to value */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: currentVal / 100 }}
          transition={reduce ? INSTANT_TRANSITION : SPRING_SMOOTH}
          className="pointer-events-none absolute inset-0 origin-left"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${st.subGlow} 100%)`,
            opacity: 0.38 * translucency,
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="font-serif text-xs font-medium tracking-wider">{st.label}</span>
          <span className="font-mono-num text-[10px]" style={{ color: st.fgSub }}>
            {pressed ? "透光润泽" : "按压拖滑"}
          </span>
        </div>

        <div className="relative z-10 flex items-baseline justify-between">
          <span className={cn("font-mono-num font-semibold tracking-tight", compact ? "text-2xl" : "text-3xl")}>
            {currentVal}
            <span className="text-xs opacity-55 ml-0.5">%</span>
          </span>
          <span className="font-serif text-[11px]" style={{ color: st.fgSub }}>
            温润如脂
          </span>
        </div>
      </motion.div>

      <div className="flex items-center justify-between rounded-pill border border-line bg-surface p-1 text-[11px]">
        <div className="flex items-center gap-1">
          {JADE_KEYS.map((key) => {
            const active = activeJade === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectJade(key)}
                className={cn(
                  "relative rounded-pill px-2.5 py-0.5 font-medium cursor-pointer transition-colors",
                  active ? "text-fg-inverse" : "text-fg-secondary hover:text-fg"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`jade-variety-pill-${uid}`}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill bg-inverse"
                  />
                )}
                <span className="relative z-10">{JADE_STYLES[key].label.slice(2)}</span>
              </button>
            );
          })}
        </div>
        {!compact && <span className="font-mono-num text-[10px] pr-2 text-fg-muted">次表面透光</span>}
      </div>
    </div>
  );
}
