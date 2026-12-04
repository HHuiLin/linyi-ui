"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { capturePointer, useDragGate, type DragGateMode } from "@/lib/touch";
import { blockEndingPointer, useInertWhileEnding } from "@/components/ui/inert-while-ending";

/* ---------------------------------- 色彩换算 ---------------------------------- */

export interface Hsva {
  /** 0–360 */
  h: number;
  /** 0–1 */
  s: number;
  /** 0–1 */
  v: number;
  /** 0–1 */
  a: number;
}

export type ColorFormat = "hex" | "rgb" | "oklch";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const pad2 = (n: number) => Math.round(n).toString(16).padStart(2, "0");

export function hsvaToRgba({ h, s, v, a }: Hsva) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a };
}

export function rgbaToHsva(r: number, g: number, b: number, a = 1): Hsva {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const d = max - Math.min(rn, gn, bn);
  let h = 0;
  if (d) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max, a };
}

/** 解析 #RGB、#RRGGBB、#RRGGBBAA；无效时返回 null */
export function parseHex(input: string): Hsva | null {
  const clean = input.trim().replace(/^#/, "");
  if (!/^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(clean)) return null;
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join("") : clean;
  const n = (i: number) => parseInt(full.slice(i, i + 2), 16);
  return rgbaToHsva(n(0), n(2), n(4), full.length === 8 ? n(6) / 255 : 1);
}

export function hsvaToHex(hsva: Hsva) {
  const { r, g, b, a } = hsvaToRgba(hsva);
  const base = `#${pad2(r)}${pad2(g)}${pad2(b)}`.toUpperCase();
  return a < 1 ? `${base}${pad2(a * 255).toUpperCase()}` : base;
}

export function hsvaToRgbString(hsva: Hsva) {
  const { r, g, b, a } = hsvaToRgba(hsva);
  const rgb = `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`;
  return a < 1 ? `rgb(${rgb} / ${Math.round(a * 100)}%)` : `rgb(${rgb})`;
}

/** sRGB 转 OKLCH（Björn Ottosson 的 OKLab 公式） */
export function hsvaToOklchString(hsva: Hsva) {
  const { r, g, b, a } = hsvaToRgba(hsva);
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  const H = C < 0.0001 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  const body = `${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(1)}`;
  return a < 1 ? `oklch(${body} / ${Math.round(a * 100)}%)` : `oklch(${body})`;
}

export function formatColor(hsva: Hsva, format: ColorFormat) {
  if (format === "rgb") return hsvaToRgbString(hsva);
  if (format === "oklch") return hsvaToOklchString(hsva);
  return hsvaToHex(hsva);
}

const FALLBACK: Hsva = { h: 8, s: 0.8, v: 0.76, a: 1 };

/* ---------------------------------- 拖拽区域 ---------------------------------- */

/**
 * 取色区和滑轨的拖动。鼠标按下就取色；触屏上取色区按住 300 毫秒才跟手，
 * 滑轨横着拖才跟手，竖着滑过去交给页面滚动；轻点一下直接取那一点。
 */
function useDragArea(onMove: (x: number, y: number) => void, onEnd: () => void, mode: DragGateMode) {
  const ref = React.useRef<HTMLDivElement>(null);
  const gate = useDragGate(ref, mode);
  const at = (el: HTMLElement, e: { clientX: number; clientY: number }) => {
    const rect = el.getBoundingClientRect();
    onMove(clamp01((e.clientX - rect.left) / rect.width), clamp01((e.clientY - rect.top) / rect.height));
  };
  return {
    ref,
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      const el = event.currentTarget;
      gate.down(event, (origin) => {
        capturePointer(el, origin.pointerId, true);
        el.focus({ preventScroll: true });
        at(el, origin);
      });
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      if (gate.move(event)) at(event.currentTarget, event);
    },
    onPointerUp(event: React.PointerEvent<HTMLElement>) {
      const { tap, dragged } = gate.up(event);
      if (tap) {
        event.currentTarget.focus({ preventScroll: true });
        at(event.currentTarget, event);
      }
      if (tap || dragged) onEnd();
    },
    onPointerCancel() {
      const dragged = gate.isActive();
      gate.cancel();
      if (dragged) onEnd();
    },
  };
}

function Thumb({ x, y, className }: { x: MotionValue<number>; y?: MotionValue<number>; className?: string }) {
  const tx = useTransform(x, (v) => `${v * 100}%`);
  const fallbackY = useMotionValue(0.5);
  const ty = useTransform(y ?? fallbackY, (v) => `${v * 100}%`);
  return (
    <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ x: tx }}>
      <motion.span className="absolute inset-0" style={{ y: ty }}>
        <span
          className={cn(
            "absolute top-0 left-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-[rgb(255_255_255)] shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_2px_4px_rgb(0_0_0/0.25)]",
            className
          )}
          style={{ background: "var(--cp-solid)" }}
        />
      </motion.span>
    </motion.span>
  );
}

/* ---------------------------------- 面板 ---------------------------------- */

export interface ColorPickerPanelProps extends Omit<React.ComponentPropsWithRef<"div">, "defaultValue" | "onChange"> {
  /** 受控颜色，十六进制 */
  value?: string;
  defaultValue?: string;
  /** 松手或键盘调整后回调；拖拽中不触发 */
  onValueChange?: (hex: string, detail: { hsva: Hsva; rgb: string; oklch: string }) => void;
  /** 显示透明度轨道，默认显示 */
  showAlpha?: boolean;
  /** 预设色板 */
  swatches?: string[];
  defaultFormat?: ColorFormat;
}

export function ColorPickerPanel({
  value: valueProp,
  defaultValue,
  onValueChange,
  showAlpha = true,
  swatches,
  defaultFormat = "hex",
  className,
  style,
  ...props
}: ColorPickerPanelProps) {
  const controlled = valueProp === undefined ? null : (parseHex(valueProp) ?? FALLBACK);
  const [inner, setInner] = React.useState<Hsva>(() => parseHex(defaultValue ?? "") ?? FALLBACK);
  const hsva = controlled ?? inner;
  const live = React.useRef(hsva);

  const sat = useMotionValue(hsva.s);
  const bright = useMotionValue(1 - hsva.v);
  const hue = useMotionValue(hsva.h / 360);
  const alpha = useMotionValue(hsva.a);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const textRef = React.useRef<HTMLInputElement | null>(null);
  const [format, setFormat] = React.useState<ColorFormat>(defaultFormat);
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<number | null>(null);
  const [, forceRender] = React.useReducer((n: number) => n + 1, 0);

  /** 拖拽中直接写 DOM：滑块位置、CSS 变量和色值文本 */
  const paint = React.useCallback(
    (next: Hsva) => {
      live.current = next;
      sat.set(next.s);
      bright.set(1 - next.v);
      hue.set(next.h / 360);
      alpha.set(next.a);
      const el = rootRef.current;
      if (el) {
        const { r, g, b } = hsvaToRgba(next);
        el.style.setProperty("--cp-hue", `hsl(${next.h} 100% 50%)`);
        el.style.setProperty("--cp-rgb", `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`);
        el.style.setProperty("--cp-solid", `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`);
        el.style.setProperty("--cp-color", hsvaToRgbString(next));
      }
      if (textRef.current && document.activeElement !== textRef.current) {
        textRef.current.value = formatColor(next, format);
      }
    },
    [alpha, bright, format, hue, sat]
  );

  // 外部值或格式变化时同步画面
  const key = `${hsva.h}|${hsva.s}|${hsva.v}|${hsva.a}`;
  React.useEffect(() => {
    paint(hsva);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, format]);

  React.useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const commit = (next = live.current) => {
    paint(next);
    if (controlled === null) setInner(next);
    else forceRender();
    onValueChange?.(hsvaToHex(next), { hsva: next, rgb: hsvaToRgbString(next), oklch: hsvaToOklchString(next) });
  };

  const padDrag = useDragArea((x, y) => paint({ ...live.current, s: x, v: 1 - y }), () => commit(), "hold");
  const hueDrag = useDragArea((x) => paint({ ...live.current, h: x * 360 }), () => commit(), "x");
  const alphaDrag = useDragArea((x) => paint({ ...live.current, a: Math.round(x * 100) / 100 }), () => commit(), "x");

  const keyStep = (event: React.KeyboardEvent, apply: (delta: number, edge?: "min" | "max") => Hsva | null) => {
    const big = event.shiftKey ? 10 : 1;
    const map: Record<string, number> = { ArrowRight: big, ArrowUp: big, ArrowLeft: -big, ArrowDown: -big };
    let next: Hsva | null = null;
    if (event.key in map) next = apply(map[event.key]);
    else if (event.key === "Home") next = apply(0, "min");
    else if (event.key === "End") next = apply(0, "max");
    if (!next) return;
    event.preventDefault();
    commit(next);
  };

  const cur = live.current;
  const solid = hsvaToRgba(hsva);
  const rgbTriplet = `${Math.round(solid.r)} ${Math.round(solid.g)} ${Math.round(solid.b)}`;
  // 首帧就带上颜色变量，避免挂载后才补色；拖拽中由 paint 直接覆盖
  const cssVars = {
    "--cp-hue": `hsl(${hsva.h} 100% 50%)`,
    "--cp-rgb": rgbTriplet,
    "--cp-solid": `rgb(${rgbTriplet})`,
    "--cp-color": hsvaToRgbString(hsva),
  } as React.CSSProperties;
  const copyText = async () => {
    const text = formatColor(live.current, format);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // 剪贴板被拒时仍显示文本，用户可以手动选择
    }
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const trackCls =
    "relative h-3 w-full cursor-pointer touch-pan-y rounded-pill outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";
  const checker =
    "repeating-conic-gradient(rgb(0 0 0 / 0.12) 0% 25%, transparent 0% 50%) 0 0 / 8px 8px";

  return (
    <div
      ref={rootRef}
      data-slot="color-picker-panel"
      className={cn("w-60 space-y-3", className)}
      style={{ ...cssVars, ...style }}
      {...props}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label="饱和度与明度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(cur.s * 100)}
        aria-valuetext={`饱和度 ${Math.round(cur.s * 100)}%，明度 ${Math.round(cur.v * 100)}%`}
        className="relative aspect-[4/3] w-full cursor-crosshair touch-manipulation rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{
          background:
            "linear-gradient(to top, rgb(0 0 0), transparent), linear-gradient(to right, rgb(255 255 255), transparent), var(--cp-hue)",
        }}
        {...padDrag}
        onKeyDown={(event) =>
          keyStep(event, (d, edge) => {
            const c = live.current;
            if (edge) return { ...c, s: edge === "min" ? 0 : 1 };
            const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
            return vertical ? { ...c, v: clamp01(c.v + d / 100) } : { ...c, s: clamp01(c.s + d / 100) };
          })
        }
      >
        <Thumb x={sat} y={bright} />
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="色相"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(cur.h)}
        className={trackCls}
        style={{
          background:
            "linear-gradient(to right, rgb(255 0 0), rgb(255 255 0), rgb(0 255 0), rgb(0 255 255), rgb(0 0 255), rgb(255 0 255), rgb(255 0 0))",
        }}
        {...hueDrag}
        onKeyDown={(event) =>
          keyStep(event, (d, edge) => {
            const c = live.current;
            if (edge) return { ...c, h: edge === "min" ? 0 : 359 };
            return { ...c, h: (c.h + d * 3 + 360) % 360 };
          })
        }
      >
        <Thumb x={hue} />
      </div>

      {showAlpha && (
        <div
          role="slider"
          tabIndex={0}
          aria-label="透明度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(cur.a * 100)}
          className={trackCls}
          style={{ background: `linear-gradient(to right, transparent, var(--cp-solid)), ${checker}` }}
          {...alphaDrag}
          onKeyDown={(event) =>
            keyStep(event, (d, edge) => {
              const c = live.current;
              if (edge) return { ...c, a: edge === "min" ? 0 : 1 };
              return { ...c, a: Math.round(clamp01(c.a + d / 100) * 100) / 100 };
            })
          }
        >
          <Thumb x={alpha} />
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="size-7 shrink-0 rounded-[7px] border border-line"
          style={{ background: `linear-gradient(var(--cp-color), var(--cp-color)), ${checker}` }}
        />
        <select
          aria-label="色值格式"
          value={format}
          onChange={(event) => setFormat(event.target.value as ColorFormat)}
          className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line bg-surface px-1.5 font-mono-num text-[10px] text-fg-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option value="hex">HEX</option>
          <option value="rgb">RGB</option>
          <option value="oklch">OKLCH</option>
        </select>
        <input
          ref={textRef}
          aria-label="色值"
          defaultValue={formatColor(hsva, format)}
          readOnly={format !== "hex"}
          spellCheck={false}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          onBlur={(event) => {
            const parsed = format === "hex" ? parseHex(event.currentTarget.value) : null;
            if (parsed) commit(parsed);
            else event.currentTarget.value = formatColor(live.current, format);
          }}
          className="h-7 min-w-0 flex-1 rounded-[7px] border border-line bg-surface px-2 font-mono-num text-[11px] text-fg outline-none focus-visible:border-accent read-only:text-fg-secondary"
        />
        <button
          type="button"
          aria-label="复制色值"
          onClick={copyText}
          className={cn(
            "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-fg-muted outline-none transition-colors hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent",
            copied && "text-success"
          )}
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        </button>
      </div>

      {swatches && swatches.length > 0 && (
        <div role="group" aria-label="预设颜色" className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
          {swatches.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`选择 ${hex}`}
              aria-pressed={hsvaToHex(cur) === hex.toUpperCase()}
              onClick={() => {
                const parsed = parseHex(hex);
                if (parsed) commit(parsed);
              }}
              className="size-5 cursor-pointer rounded-[6px] border border-line outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-accent aria-pressed:ring-2 aria-pressed:ring-fg/40"
              style={{ background: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- 浮层触发 ---------------------------------- */

export const colorPickerTriggerVariants = cva(
  "inline-flex cursor-pointer items-center gap-2 rounded-control border border-line bg-surface font-mono-num text-fg outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent",
  {
    variants: {
      size: {
        sm: "h-control-sm pl-1 pr-2.5 text-[11px]",
        md: "h-control-md pl-1.5 pr-3 text-xs",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export interface ColorPickerProps
  extends Omit<ColorPickerPanelProps, "className">,
    VariantProps<typeof colorPickerTriggerVariants> {
  /** 触发按钮的读屏名称 */
  label?: string;
  className?: string;
  panelClassName?: string;
  side?: React.ComponentProps<typeof BasePopover.Positioner>["side"];
}

export function ColorPicker({
  label = "选择颜色",
  value,
  defaultValue,
  onValueChange,
  size,
  className,
  panelClassName,
  side = "bottom",
  ...panelProps
}: ColorPickerProps) {
  const [shown, setShown] = React.useState(() => value ?? defaultValue ?? hsvaToHex(FALLBACK));
  const current = value ?? shown;
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  const resolvedSize = size ?? "md";

  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        data-slot="color-picker-trigger"
        data-size={resolvedSize}
        aria-label={`${label}，当前 ${current}`}
        className={cn("ui-focus-ring", colorPickerTriggerVariants({ size: resolvedSize }), className)}
      >
        <span aria-hidden="true" className="size-5 rounded-[6px] border border-line" style={{ background: current }} />
        <span>{current}</span>
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} sideOffset={8} align="start" className="z-[var(--z-popover)]">
          <BasePopover.Popup
            ref={popupRef}
            data-slot="color-picker-content"
            aria-label={label}
            onPointerDownCapture={blockEndingPointer}
            className="ui-overlay-grow rounded-[14px] border border-line-strong bg-surface p-3 text-fg shadow-popover outline-none"
          >
            <ColorPickerPanel
              value={value}
              defaultValue={value === undefined ? shown : undefined}
              onValueChange={(hex, detail) => {
                setShown(hex);
                onValueChange?.(hex, detail);
              }}
              className={panelClassName}
              {...panelProps}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
