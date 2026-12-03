"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotionConfig,
  useTransform,
} from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_PROGRESS, SPRING_SMOOTH, swapTextRecipe } from "@/lib/motion";
import { isFinePointer } from "@/lib/touch";
import { playSound } from "@/lib/sound";

export type ImageGenerationStatus = "queued" | "generating" | "refining" | "done" | "cancelled" | "failed";

const STATUS_TEXT: Record<ImageGenerationStatus, string> = {
  queued: "排队中",
  generating: "正在生成",
  refining: "正在细化",
  done: "已完成",
  cancelled: "已取消",
  failed: "生成失败",
};

/** 没给真实进度时，按阶段估一个清晰度，只用来驱动噪点和虚化，不显示成数字 */
const STATUS_LEVEL: Record<ImageGenerationStatus, number> = {
  queued: 0,
  generating: 0.35,
  refining: 0.82,
  done: 1,
  cancelled: 0,
  failed: 0,
};

const ACTIVE: ImageGenerationStatus[] = ["queued", "generating", "refining"];
const GRID = 72;
const FPS = 24;

export const imageGenerationVariants = cva("flex w-full flex-col gap-2.5", {
  variants: {
    size: {
      sm: "max-w-[240px]",
      md: "max-w-[420px]",
      fluid: "",
    },
  },
  defaultVariants: { size: "md" },
});

export interface ImageGenerationProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof imageGenerationVariants> {
  /** 生成阶段，由调用方控制 */
  status?: ImageGenerationStatus;
  /** 真实进度，0 到 1。不传时按阶段估算清晰度，但不显示百分比 */
  progress?: number;
  /** 当前步数，和 totalSteps 一起给时显示步数和进度条 */
  step?: number;
  /** 总步数 */
  totalSteps?: number;
  /** 排队位次，排队时显示「前面还有 N 个」 */
  queuePosition?: number;
  /** 提示词，显示在画框下方，也用作读屏名称 */
  prompt?: string;
  /** 完成后的图片描述，读屏用；不传时用提示词 */
  alt?: string;
  /** 右上角分辨率角标，传 null 不显示 */
  resolution?: string | null;
  /** 画框宽高比，例如 1、4 / 3、"16 / 9" */
  aspectRatio?: number | string;
  /** 换中间预览时改这个值，新旧两张会交叉淡换 */
  mediaKey?: string | number;
  /** 失败原因 */
  error?: string;
  /** 生成中按下取消 */
  onCancel?: () => void;
  /** 失败后按下重试 */
  onRetry?: () => void;
  /** 取消或完成后按下重新生成 */
  onRegenerate?: () => void;
  /** 精确指针悬停时噪点在指针附近散开 */
  interactive?: boolean;
  /** 完成时放快门音 */
  sound?: boolean;
  /** 图片插槽：中间预览或最终图，铺满画框 */
  children?: React.ReactNode;
}

function usePageVisible() {
  const [visible, setVisible] = React.useState(true);
  React.useEffect(() => {
    const update = () => setVisible(document.visibilityState !== "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

/** 把任意 CSS 颜色（含 oklch）读成 rgb 三元组 */
function readColor(probe: HTMLElement, variable: string): [number, number, number] {
  const value = getComputedStyle(probe).getPropertyValue(variable).trim() || "gray";
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return [136, 136, 136];
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/**
 * 生图进度：画面从噪点慢慢清晰，可以取消，失败可以重试。
 * 阶段由调用方控制；最终图放进插槽，完成时不重新挂载。
 */
export function ImageGeneration({
  status = "generating",
  progress,
  step,
  totalSteps,
  queuePosition,
  prompt,
  alt,
  resolution = "1024 × 1024",
  aspectRatio = 1,
  mediaKey,
  error,
  onCancel,
  onRetry,
  onRegenerate,
  interactive = true,
  sound = true,
  size,
  className,
  children,
  ...props
}: ImageGenerationProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const frameRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const regenerateRef = React.useRef<HTMLButtonElement>(null);
  const inView = useInView(frameRef, { margin: "80px" });
  const pageVisible = usePageVisible();
  const active = ACTIVE.includes(status);
  const hasSteps = typeof step === "number" && typeof totalSteps === "number" && totalSteps > 0;
  const realProgress =
    typeof progress === "number" ? Math.min(1, Math.max(0, progress)) : hasSteps ? Math.min(1, step! / totalSteps!) : undefined;

  // 目标清晰度：有真实进度时按进度，否则按阶段估
  const target = React.useMemo(() => {
    if (status === "done") return 1;
    if (status === "queued") return 0;
    if (status === "cancelled" || status === "failed") return undefined;
    if (realProgress !== undefined) return status === "refining" ? Math.max(0.82, realProgress) : realProgress * 0.9;
    return STATUS_LEVEL[status];
  }, [status, realProgress]);

  const level = useMotionValue(target ?? 0);
  React.useEffect(() => {
    if (target === undefined) return; // 取消和失败时画面停在原处
    if (reduce) {
      level.set(target);
      return;
    }
    const controls = animate(level, target, status === "done" ? { ...EASE_OUT, duration: 0.6 } : SPRING_PROGRESS);
    return () => controls.stop();
  }, [target, status, reduce, level]);

  const blur = useTransform(level, (v) => `blur(${(1 - v) * 24}px) saturate(${0.3 + v * 0.7})`);

  // 噪点画布
  const colors = React.useRef<{ well: [number, number, number]; ink: [number, number, number] } | null>(null);
  const pointer = React.useRef<{ x: number; y: number } | null>(null);
  const dims = React.useMemo(() => {
    const ratio =
      typeof aspectRatio === "number"
        ? aspectRatio
        : (() => {
            const [w, h] = String(aspectRatio).split("/").map((n) => Number(n.trim()));
            return w && h ? w / h : 1;
          })();
    return ratio >= 1 ? { w: GRID, h: Math.max(8, Math.round(GRID / ratio)) } : { w: Math.max(8, Math.round(GRID * ratio)), h: GRID };
  }, [aspectRatio]);

  const drawFrame = React.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (!colors.current && frameRef.current) {
      colors.current = { well: readColor(frameRef.current, "--color-well"), ink: readColor(frameRef.current, "--color-fg-muted") };
    }
    const palette = colors.current;
    if (!palette) return;
    const { w, h } = dims;
    const image = ctx.createImageData(w, h);
    const data = image.data;
    const v = level.get();
    const density = Math.max(0, 1 - v * 1.05);
    const p = pointer.current;
    const radius = w * 0.22;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const t = Math.random();
        let alpha = density * (0.55 + 0.45 * Math.random());
        if (p) {
          const d = Math.hypot(x - p.x, y - p.y);
          if (d < radius) alpha *= 0.25 + 0.75 * (d / radius);
        }
        data[i] = palette.well[0] + (palette.ink[0] - palette.well[0]) * t;
        data[i + 1] = palette.well[1] + (palette.ink[1] - palette.well[1]) * t;
        data[i + 2] = palette.well[2] + (palette.ink[2] - palette.well[2]) * t;
        data[i + 3] = alpha * 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, [dims, level]);

  // 换主题时重读颜色
  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      colors.current = null;
      drawFrame();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => observer.disconnect();
  }, [drawFrame]);

  const looping = active && inView && pageVisible && !reduce;
  React.useEffect(() => {
    drawFrame();
    if (!looping) return;
    let raf = 0;
    let last = 0;
    const gap = 1000 / (status === "queued" ? FPS / 2 : FPS);
    const tick = (now: number) => {
      if (now - last >= gap) {
        last = now;
        drawFrame();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [looping, status, drawFrame]);

  // 减弱动效：清晰度变了就重画一帧静止颗粒
  useMotionValueEvent(level, "change", () => {
    if (reduce) drawFrame();
  });

  // 完成时放快门音；取消后焦点移到重新生成
  const prevStatus = React.useRef(status);
  React.useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (prev === status) return;
    if (status === "done" && sound) playSound("shutter");
    if (status === "cancelled") requestAnimationFrame(() => regenerateRef.current?.focus({ preventScroll: true }));
  }, [status, sound]);

  // 播报：阶段变化和进度每过四分之一
  const [announcement, setAnnouncement] = React.useState("");
  const quarter = realProgress === undefined ? -1 : Math.floor(realProgress * 4);
  React.useEffect(() => {
    let text: string = STATUS_TEXT[status];
    if (status === "failed" && error) text = `${text}：${error}`;
    setAnnouncement(text);
  }, [status, error]);
  React.useEffect(() => {
    if (status !== "generating" || quarter <= 0 || quarter >= 4) return;
    setAnnouncement(`正在生成，已完成 ${quarter * 25}%`);
  }, [quarter, status]);

  const statusLine = (() => {
    if (status === "queued" && queuePosition && queuePosition > 0) return `排队中，前面还有 ${queuePosition} 个`;
    if (status === "failed" && error) return `生成失败：${error}`;
    return STATUS_TEXT[status];
  })();

  const frameLabel =
    status === "done" ? alt ?? prompt ?? "生成的图片" : `${STATUS_TEXT[status]}${prompt ? `：${prompt}` : ""}`;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !active || reduce || !isFinePointer() || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: ((event.clientX - rect.left) / rect.width) * dims.w,
      y: ((event.clientY - rect.top) / rect.height) * dims.h,
    };
  };

  const textRecipe = swapTextRecipe(reduce);
  const ratioStyle = typeof aspectRatio === "number" ? String(aspectRatio) : aspectRatio;
  const regenerate = onRegenerate ?? onRetry;

  return (
    <div
      data-status={status}
      aria-busy={active || undefined}
      className={cn(imageGenerationVariants({ size }), className)}
      {...props}
    >
      <motion.div
        ref={frameRef}
        role="img"
        aria-label={frameLabel}
        tabIndex={-1}
        onPointerMove={onPointerMove}
        onPointerLeave={() => (pointer.current = null)}
        animate={{ filter: status === "cancelled" ? "grayscale(1)" : "grayscale(0)" }}
        transition={reduce ? { duration: 0 } : EASE_OUT}
        className="relative w-full overflow-hidden rounded-panel border border-line bg-well outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
        style={{ aspectRatio: ratioStyle }}
      >
        {/* 图片插槽 */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 [&>*]:size-full [&_img]:size-full [&_img]:object-cover"
          style={{ filter: status === "done" && reduce ? "none" : blur }}
          initial={false}
          animate={{ scale: reduce || status === "done" ? 1 : 1.02 }}
          transition={SPRING_SMOOTH}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={mediaKey ?? "media"}
              className="absolute inset-0 [&>*]:size-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0.12 } : EASE_OUT}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* 噪点层 */}
        <motion.canvas
          ref={canvasRef}
          aria-hidden="true"
          width={dims.w}
          height={dims.h}
          className="pointer-events-none absolute inset-0 size-full"
          initial={false}
          animate={{ opacity: status === "done" ? 0 : 1 }}
          transition={reduce ? { duration: 0.12 } : { ...EASE_OUT, duration: 0.6 }}
        />

        {/* 排队时最暗；失败时压暗 */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-inverse"
          initial={false}
          animate={{ opacity: status === "failed" ? 0.45 : status === "queued" ? 0.18 : 0 }}
          transition={reduce ? { duration: 0 } : EASE_OUT}
        />

        {resolution ? (
          <span className="absolute right-2 top-2 rounded-badge bg-surface/80 px-1.5 py-0.5 font-mono-num text-[11px] text-fg-secondary backdrop-blur-sm">
            {resolution}
          </span>
        ) : null}

        <AnimatePresence>
          {status === "failed" ? (
            <motion.div
              key="failed"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0.12 } : SPRING_SMOOTH}
              className="absolute inset-x-3 bottom-3 rounded-control bg-surface/90 px-3 py-2 text-xs text-danger backdrop-blur-sm"
            >
              {error ?? "生成没有完成，可以再试一次。"}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>

      {hasSteps && active && status !== "queued" ? (
        <div
          role="progressbar"
          aria-label="生成进度"
          aria-valuemin={0}
          aria-valuemax={totalSteps}
          aria-valuenow={step}
          aria-valuetext={`第 ${step} 步，共 ${totalSteps} 步`}
          className="h-1 w-full overflow-hidden rounded-pill bg-well"
        >
          <motion.div
            className="h-full origin-left rounded-pill bg-accent"
            initial={false}
            animate={{ scaleX: Math.min(1, step! / totalSteps!) }}
            transition={reduce ? { duration: 0 } : SPRING_PROGRESS}
          />
        </div>
      ) : null}

      <div className="flex min-h-8 items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm text-fg">
            <span className="relative inline-flex min-w-0 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={statusLine} className="truncate" {...textRecipe}>
                  {statusLine}
                </motion.span>
              </AnimatePresence>
            </span>
            {hasSteps && active && status !== "queued" ? (
              <span className="shrink-0 font-mono-num text-xs text-fg-muted tabular-nums">
                {step}/{totalSteps}
              </span>
            ) : null}
          </div>
          {prompt ? <p className="mt-0.5 truncate text-xs text-fg-muted">「{prompt}」</p> : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {active && onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-8 items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 pointer-coarse:h-11"
            >
              <X className="size-3.5" aria-hidden="true" />
              取消
            </button>
          ) : null}
          {status === "failed" && onRetry ? (
            <button
              type="button"
              onClick={() => {
                onRetry();
                requestAnimationFrame(() => frameRef.current?.focus({ preventScroll: true }));
              }}
              className="inline-flex h-8 items-center gap-1 rounded-control bg-accent px-2.5 text-xs text-accent-fg outline-none hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent/35 pointer-coarse:h-11"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              重试
            </button>
          ) : null}
          {(status === "cancelled" || (status === "done" && onRegenerate)) && regenerate ? (
            <button
              ref={regenerateRef}
              type="button"
              onClick={regenerate}
              className="inline-flex h-8 items-center gap-1 rounded-control border border-line bg-surface px-2.5 text-xs text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 pointer-coarse:h-11"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              重新生成
            </button>
          ) : null}
        </div>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
