export const PREVIEW_CONTROL = "linyi-preview-control";
export const PREVIEW_HEIGHT = "linyi-preview-height";

export type PreviewTheme = "paper" | "obsidian";
export type PreviewPreset = "xuan" | "neutral";

export interface PreviewControlMessage {
  type: typeof PREVIEW_CONTROL;
  theme: PreviewTheme;
  preset: PreviewPreset;
  replay: number;
}

export interface PreviewHeightMessage {
  type: typeof PREVIEW_HEIGHT;
  slug: string;
  height: number;
}

export function isPreviewPath(pathname: string) {
  return pathname.includes("/preview/");
}

export function readPreviewQuery(search: string): { theme: PreviewTheme; preset: PreviewPreset } {
  const params = new URLSearchParams(search);
  return {
    theme: params.get("theme") === "obsidian" ? "obsidian" : "paper",
    preset: params.get("preset") === "neutral" ? "neutral" : "xuan",
  };
}

export function isPreviewControl(data: unknown): data is PreviewControlMessage {
  if (!data || typeof data !== "object") return false;
  const msg = data as PreviewControlMessage;
  return (
    msg.type === PREVIEW_CONTROL &&
    (msg.theme === "paper" || msg.theme === "obsidian") &&
    (msg.preset === "xuan" || msg.preset === "neutral") &&
    typeof msg.replay === "number" &&
    Number.isFinite(msg.replay)
  );
}

export function isPreviewHeight(data: unknown): data is PreviewHeightMessage {
  if (!data || typeof data !== "object") return false;
  const msg = data as PreviewHeightMessage;
  return (
    msg.type === PREVIEW_HEIGHT &&
    typeof msg.slug === "string" &&
    typeof msg.height === "number" &&
    Number.isFinite(msg.height)
  );
}
