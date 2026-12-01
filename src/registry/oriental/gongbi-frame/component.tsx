"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/**
 * 装裱比例（宽 / 高）与各边绫宽（占画框宽度的百分比）。
 * 立轴天头最长、地头次之，册页四边接近等宽，横披左右更宽。
 */
const FORMATS = {
  hanging: { ratio: 0.42, top: 26, bottom: 14, side: 7 },
  album: { ratio: 0.82, top: 9, bottom: 9, side: 8 },
  horizontal: { ratio: 2.4, top: 5, bottom: 5, side: 9 },
} as const;

export type GongbiFormat = keyof typeof FORMATS;

export const gongbiFrameVariants = cva("relative mx-auto w-full shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)]", {
  variants: {
    format: {
      hanging: "max-w-[260px]",
      album: "max-w-[360px]",
      horizontal: "max-w-[640px]",
    },
  },
  defaultVariants: { format: "album" },
});

export interface GongbiFrameProps
  extends Omit<React.ComponentPropsWithRef<"figure">, "title">,
    VariantProps<typeof gongbiFrameVariants> {
  /** 画心内容：图片、器物组件或任意节点 */
  children: React.ReactNode;
  /** 画题，显示在牌记（题签）上 */
  title?: string;
  /** 牌记下的小字，如作者与年代 */
  caption?: React.ReactNode;
  /** 显示立轴的两条惊燕带，仅 hanging 有效，默认显示 */
  showStrips?: boolean;
}

/**
 * 绢本装裱画框：按立轴、册页、横披的传统比例留出绫边，画心外压一道细墨框，
 * 绫、画心底与墨框颜色都走 --oriental-mount-* 变量。
 */
export function GongbiFrame({
  children,
  title,
  caption,
  format = "album",
  showStrips = true,
  className,
  style,
  ...props
}: GongbiFrameProps) {
  const f = FORMATS[format ?? "album"];
  const silk = "var(--oriental-mount-silk, #D9CDB4)";
  const silkShade = "var(--oriental-mount-silk-shade, #C8B996)";

  return (
    <figure
      aria-label={title}
      className={cn(gongbiFrameVariants({ format }), className)}
      style={{
        aspectRatio: String(f.ratio),
        padding: `${f.top}% ${f.side}% ${f.bottom}%`,
        background: `linear-gradient(180deg, ${silk}, ${silkShade})`,
        ...style,
      }}
      {...props}
    >
      {format === "hanging" && showStrips && (
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 gap-[18%]" style={{ width: "38%", height: `${f.top * 0.82}%` }}>
          <span className="h-full flex-1" style={{ background: "var(--oriental-mount-strip, #B9A57E)" }} />
          <span className="h-full flex-1" style={{ background: "var(--oriental-mount-strip, #B9A57E)" }} />
        </span>
      )}
      {title && (
        <span
          aria-hidden="true"
          className="absolute top-[3%] right-[9%] flex max-h-[20%] flex-col items-center gap-1 px-1 py-1.5 font-kai text-[11px] leading-none [writing-mode:vertical-rl]"
          style={{
            background: "var(--oriental-mount-label, #F2ECDD)",
            color: "var(--oriental-mount-label-ink, #2B2A27)",
            border: "1px solid var(--oriental-mount-label-edge, #BBA987)",
          }}
        >
          {title}
        </span>
      )}
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          background: "var(--oriental-mount-paper, #EDE4CF)",
          boxShadow: "0 0 0 1px var(--oriental-mount-ink-line, #3A342C), 0 0 0 4px var(--oriental-mount-inner-silk, #E6DCC5)",
        }}
      >
        {children}
      </div>
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-[3%] text-center text-[10px] text-ink-3">{caption}</figcaption>
      )}
    </figure>
  );
}
