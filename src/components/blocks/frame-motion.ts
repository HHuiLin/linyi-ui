import { FRAME_EASE, FRAME_MS } from "@/components/blocks/frame-width";

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 文档宽度已经是目标宽度。这里只把外观从上一档缩放到 1，避免宽度过渡里每一帧都重排。
 * base 用来保住居中位移，例如 `translateX(-50%)`。
 */
export function runFrameScale(el: HTMLElement, enter: number, base = "") {
  const prefix = base ? `${base} ` : "";
  if (enter === 1 || prefersReducedMotion()) {
    el.style.transition = "";
    el.style.transform = base;
    el.style.pointerEvents = "";
    return () => {};
  }
  el.style.transition = "none";
  el.style.transformOrigin = "top center";
  el.style.transform = `${prefix}scale(${enter})`;
  el.style.pointerEvents = "none";
  el.getBoundingClientRect();
  el.style.transition = `transform ${FRAME_MS}ms ${FRAME_EASE}`;
  el.style.transform = `${prefix}scale(1)`;
  const timer = window.setTimeout(() => {
    if (!el.isConnected) return;
    el.style.transition = "";
    el.style.transform = base;
    el.style.pointerEvents = "";
  }, FRAME_MS + 40);
  return () => window.clearTimeout(timer);
}

/** 同一次点击里，外壳高度从旧值走到新值。结束后可放开，让内容自己撑高。 */
export function runHeightEase(el: HTMLElement, from: number, to: number, release = false) {
  if (prefersReducedMotion() || Math.abs(from - to) < 2) {
    el.style.transition = "none";
    el.style.height = release ? "" : `${to}px`;
    return () => {};
  }
  el.style.transition = "none";
  el.style.height = `${from}px`;
  el.style.overflow = "hidden";
  el.getBoundingClientRect();
  el.style.transition = `height ${FRAME_MS}ms ${FRAME_EASE}`;
  el.style.height = `${to}px`;
  const timer = window.setTimeout(() => {
    if (!el.isConnected) return;
    el.style.transition = "";
    el.style.overflow = "";
    if (release) el.style.height = "";
  }, FRAME_MS + 40);
  return () => window.clearTimeout(timer);
}
