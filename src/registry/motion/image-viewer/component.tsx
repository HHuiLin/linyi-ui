"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react";
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/cn";
import { lockAxis } from "@/lib/touch";
import { EASE_EXIT, EASE_OUT, SPRING_SMOOTH } from "@/lib/motion";

export interface ImageViewerItem {
  /** 大图地址 */
  src: string;
  /** 缩略图地址，未填时用大图 */
  thumbSrc?: string;
  /** 替代文字，读屏会读出来 */
  alt: string;
  /** 底栏说明 */
  caption?: React.ReactNode;
}

export interface ImageViewerLabels {
  /** 对话框名称 */
  dialog: string;
  close: string;
  prev: string;
  next: string;
  /** 放大开关的名称，状态由 aria-pressed 表达 */
  zoom: string;
  /** 图片加载失败时的说明 */
  error: string;
  /** 缩略图按钮的名称 */
  open: (item: ImageViewerItem, index: number, total: number) => string;
  /** 序号文字，同时用于播报 */
  position: (index: number, total: number) => string;
}

const DEFAULT_LABELS: ImageViewerLabels = {
  dialog: "图片查看",
  close: "关闭",
  prev: "上一张",
  next: "下一张",
  zoom: "放大",
  error: "图片没有加载出来",
  open: (item, index, total) => `查看第 ${index + 1} 张，共 ${total} 张：${item.alt}`,
  position: (index, total) => `第 ${index + 1} 张，共 ${total} 张`,
};

export interface ImageViewerProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 图片列表 */
  items: ImageViewerItem[];
  /** 受控：是否打开 */
  open?: boolean;
  /** 非受控：初始是否打开 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 受控：当前第几张，从 0 开始 */
  index?: number;
  /** 非受控：初始第几张 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** 放大倍数 */
  zoomScale?: number;
  /** 最后一张之后回到第一张 */
  loop?: boolean;
  /** 缩略图列数 */
  columns?: number;
  /** 缩略图按钮的类名 */
  thumbClassName?: string;
  /** 界面文字，按需覆盖 */
  labels?: Partial<ImageViewerLabels>;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 等比放进容器后的图片区域，居中 */
function containRect(box: Rect, naturalWidth: number, naturalHeight: number): Rect {
  const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

/** 从缩略图到画框的起始变换：等比缩放、平移到缩略图中心，再按缩略图的裁切范围剪掉多出的部分 */
function fromThumb(frame: Rect, image: Rect, thumb: Rect, radius: number) {
  const scale = Math.max(thumb.width / image.width, thumb.height / image.height);
  const x = thumb.x + thumb.width / 2 - (frame.x + frame.width / 2);
  const y = thumb.y + thumb.height / 2 - (frame.y + frame.height / 2);
  const insetX = Math.max(0, (frame.width - thumb.width / scale) / 2);
  const insetY = Math.max(0, (frame.height - thumb.height / scale) / 2);
  const clip = `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px round ${radius / scale}px)`;
  return { x, y, scale, clip };
}

const CLIP_NONE = "inset(0px 0px 0px 0px round 0px)";

/** 画框未变换时的位置：动画途中 getBoundingClientRect 会带上缩放，这里按布局偏移来量 */
function layoutRect(el: HTMLElement): Rect {
  const parent = el.offsetParent as HTMLElement | null;
  const base = parent ? parent.getBoundingClientRect() : { x: 0, y: 0 };
  return { x: base.x + el.offsetLeft, y: base.y + el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
}

function inViewport(rect: Rect) {
  return rect.width > 0 && rect.y + rect.height > 0 && rect.y < window.innerHeight && rect.x + rect.width > 0 && rect.x < window.innerWidth;
}

const PAGE_IN: Transition = { ...EASE_OUT, duration: 0.26 };

const pageVariants = {
  enter: (dir: number) => ({ x: `${dir * 100}%`, opacity: 0.4 }),
  center: { x: "0%", opacity: 1, transition: PAGE_IN },
  exit: (dir: number) => ({ x: `${dir * -100}%`, opacity: 0.4, transition: { ...EASE_EXIT, duration: 0.24 } }),
};

const fadeVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

/** 横向轻扫翻页的阈值：位移或速度够一项即可，且横向要明显大于纵向 */
const SWIPE_DISTANCE = 56;
const SWIPE_VELOCITY = 0.45;

/**
 * 图片灯箱：缩略图点开后，大图从缩略图的位置和裁切长到画框里。
 * 左右翻页、轻扫翻页，放大后可拖动平移；关闭时缩回当前这张的缩略图。
 */
export function ImageViewer({
  items,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  zoomScale = 2,
  loop = false,
  columns = 3,
  thumbClassName,
  labels: labelsProp,
  className,
  style,
  ...props
}: ImageViewerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const total = items.length;
  const reduceMotion = useReducedMotion() ?? false;

  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const [innerIndex, setInnerIndex] = React.useState(defaultIndex);
  const open = openProp ?? innerOpen;
  const index = Math.min(Math.max(indexProp ?? innerIndex, 0), Math.max(total - 1, 0));

  const [direction, setDirection] = React.useState(1);
  const [zoomed, setZoomed] = React.useState(false);
  const [panBounds, setPanBounds] = React.useState({ x: 0, y: 0 });
  const [failed, setFailed] = React.useState<ReadonlySet<number>>(() => new Set());
  /** 打开或缩回途中，当前这张的缩略图先藏起来 */
  const [hiddenThumb, setHiddenThumb] = React.useState<number | null>(null);

  const thumbRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const actionsRef = React.useRef<BaseDialog.Root.Actions | null>(null);
  const swipeRef = React.useRef<{ id: number; x: number; y: number; t: number } | null>(null);
  /** 关闭完成时焦点回到「当前这张」的缩略图，从引用读最新序号 */
  const indexRef = React.useRef(0);
  React.useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const growX = useMotionValue(0);
  const growY = useMotionValue(0);
  const growScale = useMotionValue(1);
  const growClip = useMotionValue(CLIP_NONE);
  const growOpacity = useMotionValue(0);
  const swipeX = useMotionValue(0);
  const zoom = useMotionValue(1);
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp]
  );

  const setIndex = React.useCallback(
    (next: number) => {
      if (indexProp === undefined) setInnerIndex(next);
      onIndexChange?.(next);
    },
    [indexProp, onIndexChange]
  );

  const resetZoom = React.useCallback(
    (instant: boolean) => {
      setZoomed(false);
      if (instant || reduceMotion) {
        zoom.jump(1);
        panX.jump(0);
        panY.jump(0);
        return;
      }
      animate(zoom, 1, SPRING_SMOOTH);
      animate(panX, 0, SPRING_SMOOTH);
      animate(panY, 0, SPRING_SMOOTH);
    },
    [panX, panY, reduceMotion, zoom]
  );

  /** 量出缩略图到画框的起始变换；缩略图不在屏幕上时返回空 */
  const measureGrow = React.useCallback(
    (at: number) => {
      const frame = frameRef.current;
      const thumb = thumbRefs.current[at];
      const thumbImg = thumb?.querySelector("img");
      if (!frame || !thumb || !thumbImg || !thumbImg.naturalWidth) return null;
      const thumbRect = thumb.getBoundingClientRect();
      if (!inViewport(thumbRect)) return null;
      const frameRect = layoutRect(frame);
      const image = containRect(frameRect, thumbImg.naturalWidth, thumbImg.naturalHeight);
      const radius = parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0;
      return fromThumb(frameRect, image, thumbRect, radius);
    },
    []
  );

  // 打开：等弹层挂上后量位置，再从缩略图长出来
  React.useEffect(() => {
    if (!open) return;
    let raf = 0;
    let tries = 0;
    const run = () => {
      if (!frameRef.current && tries++ < 6) {
        raf = requestAnimationFrame(run);
        return;
      }
      if (reduceMotion) {
        growOpacity.jump(1);
        setHiddenThumb(null);
        return;
      }
      const start = measureGrow(index);
      if (!start) {
        growX.jump(0);
        growY.jump(0);
        growClip.jump(CLIP_NONE);
        growScale.jump(0.96);
        animate(growOpacity, 1, EASE_OUT);
        animate(growScale, 1, EASE_OUT);
        return;
      }
      setHiddenThumb(index);
      growX.jump(start.x);
      growY.jump(start.y);
      growScale.jump(start.scale);
      growClip.jump(start.clip);
      growOpacity.jump(1);
      void Promise.all([
        animate(growX, 0, SPRING_SMOOTH),
        animate(growY, 0, SPRING_SMOOTH),
        animate(growScale, 1, SPRING_SMOOTH),
        animate(growClip, CLIP_NONE, SPRING_SMOOTH),
      ]).then(() => setHiddenThumb(null));
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
    // 只在打开的那一刻量一次，翻页不重新长出
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleOpenChange = (next: boolean, details: BaseDialog.Root.ChangeEventDetails) => {
    if (next) {
      setOpen(true);
      return;
    }
    const target = reduceMotion ? null : measureGrow(index);
    if (!target) {
      if (!reduceMotion) {
        details.preventUnmountOnClose();
        void Promise.all([animate(growOpacity, 0, EASE_EXIT), animate(growScale, 0.96, EASE_EXIT)]).then(() =>
          actionsRef.current?.unmount()
        );
      }
      setOpen(false);
      resetZoom(true);
      return;
    }
    details.preventUnmountOnClose();
    setOpen(false);
    resetZoom(true);
    setHiddenThumb(index);
    void Promise.all([
      animate(growX, target.x, SPRING_SMOOTH),
      animate(growY, target.y, SPRING_SMOOTH),
      animate(growScale, target.scale, SPRING_SMOOTH),
      animate(growClip, target.clip, SPRING_SMOOTH),
    ]).then(() => {
      setHiddenThumb(null);
      growOpacity.jump(0);
      actionsRef.current?.unmount();
    });
  };

  const canPrev = loop ? total > 1 : index > 0;
  const canNext = loop ? total > 1 : index < total - 1;

  const go = (step: 1 | -1) => {
    if (step === -1 && !canPrev) return;
    if (step === 1 && !canNext) return;
    resetZoom(true);
    setDirection(step);
    setIndex((index + step + total) % total);
  };

  const openAt = (at: number) => {
    setDirection(1);
    setIndex(at);
    resetZoom(true);
    if (!reduceMotion) growOpacity.jump(0);
    setOpen(true);
  };

  /** 放大到某一点：那一点尽量留在原处，平移量不超过边界 */
  const zoomTo = (next: boolean, point?: { x: number; y: number }) => {
    if (!next) {
      resetZoom(false);
      return;
    }
    const frame = frameRef.current;
    const img = frame?.querySelector<HTMLImageElement>("[data-viewer-current] img");
    if (!frame || failed.has(index)) return;
    const box = layoutRect(frame);
    // 图片尺寸还没读到时按画框大小算边界
    const shown = img?.naturalWidth
      ? containRect({ x: 0, y: 0, width: box.width, height: box.height }, img.naturalWidth, img.naturalHeight)
      : { width: box.width, height: box.height };
    const bounds = {
      x: Math.max(0, (shown.width * zoomScale - box.width) / 2),
      y: Math.max(0, (shown.height * zoomScale - box.height) / 2),
    };
    setPanBounds(bounds);
    setZoomed(true);
    const dx = point ? point.x - (box.x + box.width / 2) : 0;
    const dy = point ? point.y - (box.y + box.height / 2) : 0;
    const tx = Math.max(-bounds.x, Math.min(bounds.x, -dx * (zoomScale - 1)));
    const ty = Math.max(-bounds.y, Math.min(bounds.y, -dy * (zoomScale - 1)));
    if (reduceMotion) {
      zoom.jump(zoomScale);
      panX.jump(tx);
      panY.jump(ty);
      return;
    }
    animate(zoom, zoomScale, SPRING_SMOOTH);
    animate(panX, tx, SPRING_SMOOTH);
    animate(panY, ty, SPRING_SMOOTH);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoomTo(true);
    } else if (event.key === "-") {
      event.preventDefault();
      zoomTo(false);
    } else if (event.key === "z" || event.key === "Z") {
      event.preventDefault();
      zoomTo(!zoomed);
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (zoomed || event.button !== 0 || total < 2) return;
    swipeRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, t: event.timeStamp };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // 移够 5px 再定方向：竖着滑交给页面，这次不再翻页
    const axis = lockAxis(dx, dy);
    if (!axis) return;
    if (axis === "y") {
      swipeRef.current = null;
      swipeX.set(0);
      return;
    }
    swipeX.set(dx * 0.35);
  };

  const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    if (event.type === "pointercancel") {
      swipeX.set(0);
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const velocity = Math.abs(dx) / Math.max(1, event.timeStamp - start.t);
    const horizontal = Math.abs(dx) > Math.abs(dy) * 1.5;
    const far = Math.abs(dx) > SWIPE_DISTANCE || (velocity > SWIPE_VELOCITY && Math.abs(dx) > 16);
    if (reduceMotion) swipeX.jump(0);
    else animate(swipeX, 0, SPRING_SMOOTH);
    if (horizontal && far) go(dx < 0 ? 1 : -1);
  };

  if (total === 0) return null;
  const current = items[index];

  return (
    <div className={cn("w-full", className)} style={style} {...props}>
      <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {items.map((item, at) => (
          <li key={`${item.src}-${at}`}>
            <button
              ref={(el) => {
                thumbRefs.current[at] = el;
              }}
              type="button"
              aria-haspopup="dialog"
              aria-label={labels.open(item, at, total)}
              onClick={() => openAt(at)}
              className={cn(
                "group/thumb relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-well border border-line bg-well outline-none",
                "transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-line-strong active:scale-[0.975] motion-reduce:transition-none",
                "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                thumbClassName
              )}
              style={{ opacity: hiddenThumb === at ? 0 : undefined }}
            >
              {failed.has(at) ? (
                <span className="flex h-full w-full items-center justify-center text-fg-muted">
                  <ImageOff className="h-5 w-5" aria-hidden="true" />
                </span>
              ) : (
                <img
                  src={item.thumbSrc ?? item.src}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                  onError={() => setFailed((prev) => new Set(prev).add(at))}
                />
              )}
            </button>
          </li>
        ))}
      </ul>

      <BaseDialog.Root
        open={open}
        onOpenChange={handleOpenChange}
        actionsRef={actionsRef}
        onOpenChangeComplete={(next) => {
          // 翻过页再关时，焦点回到当前这张的缩略图，而不是打开时那张
          if (!next) thumbRefs.current[indexRef.current]?.focus({ preventScroll: true });
        }}
      >
        <BaseDialog.Portal>
          <BaseDialog.Backdrop
            className={cn(
              "fixed inset-0 z-[var(--z-modal)] bg-canvas/95 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
              reduceMotion && "duration-100"
            )}
          />
          <BaseDialog.Popup
            // 关闭时把焦点交给当前这张的缩略图；翻过页时不是打开时那张
            finalFocus={() => thumbRefs.current[indexRef.current] ?? true}
            onKeyDown={onKeyDown}
            className={cn(
              "group/viewer fixed inset-0 z-[var(--z-modal)] flex flex-col text-fg outline-none",
              reduceMotion && "transition-opacity duration-100 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
            )}
          >
            <BaseDialog.Title className="sr-only">{labels.dialog}</BaseDialog.Title>
            <p aria-live="polite" className="sr-only">
              {open ? `${labels.position(index, total)}。${current.alt}` : ""}
            </p>

            <header className="flex h-14 shrink-0 items-center justify-between px-4 transition-opacity duration-200 group-data-[ending-style]/viewer:opacity-0 group-data-[starting-style]/viewer:opacity-0">
              <span aria-hidden="true" className="font-mono-num text-xs text-fg-secondary">
                {index + 1} / {total}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-pressed={zoomed}
                  aria-label={labels.zoom}
                  disabled={failed.has(index)}
                  onClick={() => zoomTo(!zoomed)}
                  className={cn(viewerButton, zoomed && "bg-accent-soft text-accent")}
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <BaseDialog.Close aria-label={labels.close} className={viewerButton}>
                  <X className="h-4 w-4" aria-hidden="true" />
                </BaseDialog.Close>
              </div>
            </header>

            <div
              className={cn("relative min-h-0 flex-1 touch-pan-y select-none", zoomed && "touch-none")}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
            >
              <motion.div
                ref={frameRef}
                className="absolute inset-x-3 inset-y-1 sm:inset-x-16"
                style={{ x: growX, y: growY, scale: growScale, clipPath: growClip, opacity: growOpacity }}
              >
                <motion.div className="absolute inset-0 overflow-hidden" style={{ x: swipeX }}>
                  <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                      key={index}
                      data-viewer-current=""
                      custom={direction}
                      variants={reduceMotion ? fadeVariants : pageVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="absolute inset-0"
                    >
                      <motion.div
                        className={cn("h-full w-full", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
                        style={{ scale: zoom, x: panX, y: panY }}
                        drag={zoomed}
                        dragConstraints={{ left: -panBounds.x, right: panBounds.x, top: -panBounds.y, bottom: panBounds.y }}
                        dragElastic={0.08}
                        dragMomentum={!reduceMotion}
                        onDoubleClick={(event) => zoomTo(!zoomed, { x: event.clientX, y: event.clientY })}
                      >
                        {failed.has(index) ? (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-fg-muted">
                            <ImageOff className="h-6 w-6" aria-hidden="true" />
                            <span className="text-xs">{labels.error}</span>
                          </div>
                        ) : (
                          <img
                            src={current.src}
                            alt={current.alt}
                            draggable={false}
                            className="h-full w-full object-contain"
                            onError={() => setFailed((prev) => new Set(prev).add(index))}
                          />
                        )}
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            </div>

            <footer className="flex min-h-16 shrink-0 items-center gap-3 px-4 py-3 transition-opacity duration-200 group-data-[ending-style]/viewer:opacity-0 group-data-[starting-style]/viewer:opacity-0">
              <button type="button" aria-label={labels.prev} disabled={!canPrev} onClick={() => go(-1)} className={viewerButton}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1 text-center text-xs leading-relaxed text-fg-secondary">{current.caption}</div>
              <button type="button" aria-label={labels.next} disabled={!canNext} onClick={() => go(1)} className={viewerButton}>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </footer>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </div>
  );
}

const viewerButton = cn(
  "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-pill text-fg-secondary outline-none",
  "transition-[color,background-color,transform] duration-150 hover:bg-well hover:text-fg active:scale-[0.975] motion-reduce:transition-none",
  "focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-35"
);
