"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { getItemBySlug } from "@/data/catalog";
import type { PreviewStageWidth } from "@/registry/types";
import { cn } from "@/lib/cn";

const SAFE = 0.94;
const MIN_SCALE = 0.22;
const DEFAULT_MAX_SCALE = 2;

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
  const innerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<FitState | null>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const inner = innerRef.current;
    if (!stage || !inner) return;

    const measure = () => {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      const ink = measureInk(inner);
      if (stageW < 8 || stageH < 8 || !ink) return;

      const fitW = (stageW * SAFE) / ink.w;
      const fitH = (stageH * SAFE) / ink.h;
      const widthScale = Math.min(maxScale, Math.max(MIN_SCALE, fitW));
      const portrait = ink.h > ink.w * 1.05;
      const overflows = ink.h * widthScale > stageH * 1.04;
      // 按宽度放大后会裁掉高度时，改为整块放进画框，避免按钮被切掉
      const enlargingCrop = widthScale > 1 && overflows;
      const useFade = fade === true ? true : fade === false ? false : portrait && overflows && !enlargingCrop;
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
      className={cn(
        "absolute inset-0 overflow-hidden",
        useFade && "preview-fade",
        !interactive && "pointer-events-none",
        className,
      )}
    >
      <div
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
    </div>
  );
}
