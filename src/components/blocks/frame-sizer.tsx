"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import {
  frameEnterScale,
  frameWidthPx,
  type BlockViewport,
} from "@/components/blocks/frame-width";
import { runFrameScale, runHeightEase } from "@/components/blocks/frame-motion";

/**
 * 详情页、单页和模板的预览框。
 * 目标宽度只改一次，外观用缩放过渡，外壳高度跟着这一次点击走。
 */
export function FrameSizer({
  viewport,
  nominal,
  className,
  children,
}: {
  viewport: BlockViewport;
  /** 传入时覆盖默认档宽。桌面传 null，表示跟舞台一样宽。 */
  nominal?: number | null;
  className?: string;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  const heightRef = useRef<number | null>(null);
  const cancelScale = useRef<(() => void) | null>(null);
  const cancelHeight = useRef<(() => void) | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const apply = () => {
      const next = Math.round(stage.clientWidth);
      setStageWidth((prev) => (Math.abs(prev - next) < 1 ? prev : next));
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const target =
    nominal === undefined
      ? frameWidthPx(viewport, stageWidth)
      : stageWidth <= 0
        ? 0
        : nominal == null
          ? stageWidth
          : Math.max(1, Math.round(Math.min(nominal, stageWidth)));

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const sizer = sizerRef.current;
    if (!stage || !sizer || target <= 0) return;

    if (sizer.dataset.px === String(target) && sizer.dataset.viewport === viewport) return;

    const prev = Number(sizer.dataset.px || "0");
    const prevViewport = sizer.dataset.viewport ?? "";
    sizer.dataset.px = String(target);
    sizer.dataset.viewport = viewport;

    const enter = frameEnterScale(prev, target);
    const animate = prevViewport !== "" && prevViewport !== viewport && enter !== 1;
    const nextHeight = sizer.offsetHeight;
    const prevHeight = heightRef.current;
    if (animate) {
      cancelScale.current?.();
      cancelHeight.current?.();
      cancelScale.current = runFrameScale(sizer, enter);
      if (prevHeight != null && Math.abs(prevHeight - nextHeight) >= 2) {
        cancelHeight.current = runHeightEase(stage, prevHeight, nextHeight, true);
      } else {
        stage.style.overflow = "hidden";
        window.setTimeout(() => {
          if (stage.isConnected) stage.style.overflow = "";
        }, 260);
      }
    }
    heightRef.current = nextHeight;
  }, [target, viewport]);

  return (
    <div ref={stageRef} className="block-preview-shell relative w-full min-w-0">
      <div
        ref={sizerRef}
        className={cn("block-preview-sizer mx-auto w-full max-w-full origin-top", className)}
        style={target > 0 ? { width: target } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
