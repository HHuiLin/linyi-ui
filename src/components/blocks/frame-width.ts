export type BlockViewport = "desktop" | "tablet" | "mobile";

const NOMINAL: Record<BlockViewport, number | null> = {
  desktop: null,
  tablet: 768,
  mobile: 390,
};

/** 桌面跟舞台一样宽；平板 768、手机 390，但不超出舞台。舞台还没量到时返回 0。 */
export function frameWidthPx(viewport: BlockViewport, stageWidth: number) {
  if (stageWidth <= 0) return 0;
  const nominal = NOMINAL[viewport] ?? stageWidth;
  return Math.max(1, Math.round(Math.min(nominal, stageWidth)));
}

/**
 * 换宽度时的缩放起点：上一档有多宽，这一档就从那个视觉大小收到 1。
 * 返回 1 表示不用缩放（第一次出现，或两档其实一样宽）。
 */
export function frameEnterScale(fromWidth: number, toWidth: number) {
  if (fromWidth < 2 || toWidth < 2) return 1;
  if (Math.abs(fromWidth - toWidth) < 1) return 1;
  return fromWidth / toWidth;
}

export const FRAME_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
export const FRAME_MS = 220;
