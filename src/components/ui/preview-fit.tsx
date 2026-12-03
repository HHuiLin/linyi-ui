"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { getItemBySlug } from "@/data/catalog";
import type { PreviewStageWidth } from "@/registry/types";
import { cn } from "@/lib/cn";
import { useHoverCapable } from "@/lib/touch";

const SAFE = 0.94;
const MIN_SCALE = 0.22;
/** 预览只缩不放：小控件保持真实大小，不为了填满画框而放大。 */
const DEFAULT_MAX_SCALE = 1;

/** 小按钮、开关、印章一类，虚拟桌面宽度用 240；其余用 460。 */
const NARROW_STAGE_SLUGS = new Set([
  "button",
  "badge",
  "switch",
  "separator",
  "liquid-glass-button",
  "segmented-control",
  "animated-badge",
  "liquid-switch",
  "theme-toggle",
  "hold-to-confirm",
  "download-button",
  "number-ticker",
  "seal-badge",
  "ink-ring",
  "ink-button",
  "cinnabar-seal",
]);

const STAGE_WIDTH_PX: Record<PreviewStageWidth, number> = {
  narrow: 240,
  card: 460,
  wide: 960,
};

/** 优先用条目上的 stageWidth；区块未声明时按 960，小控件 240，其余 460。 */
export function previewStageWidth(
  slug: string,
  meta?: { stageWidth?: PreviewStageWidth; section?: string },
) {
  const source = meta ?? getItemBySlug(slug);
  if (source?.stageWidth) return STAGE_WIDTH_PX[source.stageWidth];
  if (source?.section === "blocks") return STAGE_WIDTH_PX.wide;
  if (NARROW_STAGE_SLUGS.has(slug)) return STAGE_WIDTH_PX.narrow;
  return STAGE_WIDTH_PX.card;
}

interface PreviewFitProps {
  children: ReactNode;
  /** 组件按这个桌面宽度排版，再整块缩小放进画框。 */
  stageWidth?: number;
  maxScale?: number;
  /** 目录卡片悬停时，在算好的比例上再放大 1.05 */
  zoom?: boolean;
  /** 首页墙可以直接操作，悬停不放大 */
  interactive?: boolean;
  /**
   * 底部羽化。不传时，按宽度缩放后仍然高出画框 35%，就自动羽化。
   */
  fade?: boolean;
  className?: string;
}

interface FitState {
  scale: number;
  fade: boolean;
}

function measureInk(inner: HTMLElement) {
  const kids = Array.from(inner.children) as HTMLElement[];
  if (kids.length === 0) return null;

  let left = Infinity;
  let top = Infinity;
  let right = 0;
  let bottom = 0;
  for (const kid of kids) {
    const x = kid.offsetLeft;
    const y = kid.offsetTop;
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x + kid.offsetWidth);
    bottom = Math.max(bottom, y + kid.offsetHeight);
  }
  const w = right - left;
  const h = bottom - top;
  if (w < 8 || h < 8) return null;
  return { w, h };
}

/** 点一下就该有反应的控件：首次点按时直接替用户点下去 */
const PRESSABLE =
  "button, a[href], summary, label, [role='button'], [role='switch'], [role='tab'], [role='checkbox'], [role='radio'], [role='option'], [role='menuitem'], input[type='checkbox'], input[type='radio']";
/** 要聚焦才能用的输入 */
const TYPABLE = "input, textarea, select, [contenteditable='true']";
/** 其余可操作的面：拖动区、滑块、画布，以及声明了 touch-action 的元素 */
const OPERABLE = "canvas, [role='slider'], [role='spinbutton'], [role='listbox'], [tabindex]";

function operableTarget(hit: Element, root: Element) {
  for (let el: Element | null = hit; el && el !== root; el = el.parentElement) {
    if (el.matches(PRESSABLE) || el.matches(TYPABLE) || el.matches(OPERABLE)) return el;
    const touch = getComputedStyle(el).touchAction;
    if (touch && touch !== "auto") return el;
  }
  return null;
}

/**
 * 触屏上的预览闸门：没点过之前，手指落在演示上只滑页面；
 * 点在可操作的地方，才把手势交给组件，同时替这一下点击生效。
 * 点到画框外面或画框滚出视口，就收回。
 */
function useTouchArm(
  enabled: boolean,
  stageRef: RefObject<HTMLDivElement | null>,
  canvasRef: RefObject<HTMLDivElement | null>,
  shieldRef: RefObject<HTMLDivElement | null>,
) {
  const [armed, setArmed] = useState(false);
  const forwarding = useRef(false);

  useEffect(() => {
    if (!enabled || !armed) return;
    const stage = stageRef.current;
    if (!stage) return;
    const onDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !stage.contains(event.target)) setArmed(false);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) setArmed(false);
    });
    document.addEventListener("pointerdown", onDown, true);
    io.observe(stage);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      io.disconnect();
    };
  }, [armed, enabled, stageRef]);

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabled || armed || forwarding.current) return;
    const canvas = canvasRef.current;
    const shield = shieldRef.current;
    if (!canvas || !shield) return;
    // 平时演示上面盖着一层透明挡板，临时让开，找出手指下面是什么
    shield.style.pointerEvents = "none";
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    shield.style.pointerEvents = "";
    if (!hit || !canvas.contains(hit)) return;
    const target = operableTarget(hit, canvas);
    // 点在空白处：照常冒泡，目录卡会进详情页
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    setArmed(true);
    const pressable = hit.closest(PRESSABLE);
    forwarding.current = true;
    try {
      if (pressable && canvas.contains(pressable)) (pressable as HTMLElement).click();
      else if (target.matches(TYPABLE)) (target as HTMLElement).focus();
    } finally {
      forwarding.current = false;
    }
  };

  return { armed, onClickCapture };
}

/**
 * 把演示放进固定桌面宽度里排版，再按画框等比缩小并居中。
 * 字号、圆角、间距保持桌面比例，四周留出约 6% 的空白。
 */
export function PreviewFit({
  children,
  stageWidth = 460,
  maxScale = DEFAULT_MAX_SCALE,
  zoom = false,
  interactive = false,
  fade,
  className,
}: PreviewFitProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const shieldRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<FitState | null>(null);
  const hoverCapable = useHoverCapable();
  const guarded = interactive && !hoverCapable;
  const touch = useTouchArm(guarded, stageRef, canvasRef, shieldRef);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const inner = innerRef.current;
    if (!stage || !inner) return;

    const measure = () => {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      const ink = measureInk(inner);
      if (stageW < 8 || stageH < 8 || !ink) return;

      // 宽度按虚拟桌面宽算，不按组件自身宽：组件再窄，也和同档的其它组件同一比例。
      const fitW = (stageW * SAFE) / Math.max(stageWidth, ink.w);
      const fitH = (stageH * SAFE) / ink.h;
      const widthScale = Math.min(maxScale, Math.max(MIN_SCALE, fitW));
      const portrait = ink.h > ink.w * 1.05;
      const overflows = ink.h * widthScale > stageH * 1.04;
      const useFade = fade === true ? true : fade === false ? false : portrait && overflows;
      const raw = useFade ? fitW : Math.min(fitW, fitH);
      const scale = Math.min(maxScale, Math.max(MIN_SCALE, raw));

      setFit((prev) => {
        if (prev && Math.abs(prev.scale - scale) < 0.004 && prev.fade === useFade) return prev;
        return { scale, fade: useFade };
      });
    };

    const ro = new ResizeObserver(measure);
    const watch = () => {
      ro.disconnect();
      ro.observe(stage);
      ro.observe(inner);
      Array.from(inner.children).forEach((el) => ro.observe(el));
    };

    watch();
    measure();
    const mo = new MutationObserver(() => {
      watch();
      measure();
    });
    mo.observe(inner, { childList: true });

    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [fade, maxScale, stageWidth]);

  const ready = fit != null;
  const scale = fit?.scale ?? 1;
  const useFade = fit?.fade ?? false;
  const style = {
    width: stageWidth,
    "--fit-scale": String(scale),
  } as CSSProperties;

  return (
    <div
      ref={stageRef}
      data-touch-armed={guarded ? String(touch.armed) : undefined}
      onClickCapture={guarded ? touch.onClickCapture : undefined}
      className={cn(
        "absolute inset-0 overflow-hidden",
        useFade && "preview-fade",
        !interactive && "pointer-events-none",
        className,
      )}
    >
      <div
        ref={canvasRef}
        className="preview-fit-canvas"
        data-ready={ready ? "true" : "false"}
        data-zoom={zoom && !useFade && scale <= 1 ? "true" : "false"}
        data-fade={useFade ? "true" : "false"}
        style={style}
      >
        <div ref={innerRef} className="flex w-full justify-center">
          {children}
        </div>
      </div>
      {guarded && !touch.armed ? (
        <div ref={shieldRef} aria-hidden="true" className="preview-touch-shield absolute inset-0" />
      ) : null}
    </div>
  );
}
