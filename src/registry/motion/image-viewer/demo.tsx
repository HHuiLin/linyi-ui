"use client";

import * as React from "react";
import { ImageViewer, type ImageViewerItem } from "./component";

/** 演示图：用 SVG 画几幅远山，免去外链图片。比例各不相同，方便看出裁切和放大。 */
function landscape(width: number, height: number, sky: string, far: string, near: string, sun: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'><rect width='${width}' height='${height}' fill='${sky}'/><circle cx='${width * 0.72}' cy='${height * 0.3}' r='${Math.min(width, height) * 0.08}' fill='${sun}'/><path d='M0 ${height * 0.62} Q ${width * 0.2} ${height * 0.38} ${width * 0.42} ${height * 0.56} T ${width} ${height * 0.5} V ${height} H 0 Z' fill='${far}'/><path d='M0 ${height * 0.8} Q ${width * 0.3} ${height * 0.62} ${width * 0.6} ${height * 0.78} T ${width} ${height * 0.74} V ${height} H 0 Z' fill='${near}'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// verify-registry: allow-hex-start（演示图的山色与天色）
const ITEMS: ImageViewerItem[] = [
  { src: landscape(1600, 1000, "#EFECE4", "#B9B3A6", "#5E5A52", "#C23B26"), alt: "晨雾里的远山", caption: "晨雾 · 横幅 16:10" },
  { src: landscape(1000, 1400, "#E4E8E3", "#9FB2A8", "#3F5A50", "#D9A441"), alt: "竖幅青绿山水", caption: "青绿 · 竖幅 5:7" },
  { src: landscape(1400, 1400, "#F1E9DC", "#C9AE8E", "#7A5A3C", "#C23B26"), alt: "秋日赭石山色", caption: "赭石 · 方幅 1:1" },
  { src: landscape(1800, 900, "#1F1D1A", "#3A3631", "#12110F", "#DA523B"), alt: "夜色中的山脊", caption: "夜山 · 长卷 2:1" },
  { src: landscape(1200, 1500, "#EAE6F0", "#AFA6C2", "#4F4766", "#E0C27A"), alt: "暮色紫山", caption: "暮色 · 竖幅 4:5" },
  { src: landscape(1500, 1000, "#E8EEF2", "#A9BCC8", "#46606E", "#F2F2EE"), alt: "雪后远山", caption: "雪霁 · 横幅 3:2" },
];
// verify-registry: allow-hex-end

export interface ImageViewerDemoProps {
  loop?: boolean;
  zoomScale?: number;
  compact?: boolean;
}

export function ImageViewerDemo({ loop = false, zoomScale = 2, compact = false }: ImageViewerDemoProps) {
  const [index, setIndex] = React.useState(0);
  const items = compact ? ITEMS.slice(0, 3) : ITEMS;

  return (
    <div className={compact ? "w-full max-w-[240px]" : "w-full max-w-sm space-y-2.5"}>
      <ImageViewer items={items} index={index} onIndexChange={setIndex} loop={loop} zoomScale={zoomScale} columns={3} />
      {!compact && (
        <p className="text-center text-xs text-fg-secondary">
          最近查看：<span className="text-fg">{items[index]?.alt}</span>
        </p>
      )}
    </div>
  );
}
