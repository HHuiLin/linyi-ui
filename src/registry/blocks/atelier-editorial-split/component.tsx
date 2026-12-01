"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { GongbiFrame, type GongbiFormat } from "@/registry/oriental/gongbi-frame/component";

export interface MineralSwatch {
  id: string;
  name: string;
  /** 色号文字，例如「三青」 */
  code: string;
  /** 色块，使用 var(--oriental-...) 或语义变量 */
  color: string;
}

export interface AtelierSpec {
  label: string;
  value: string;
}

export interface AtelierEditorialSplitProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  title?: string;
  /** 右侧正文，一段一条 */
  paragraphs?: string[];
  specs?: AtelierSpec[];
  swatches?: MineralSwatch[];
  /** 受控：当前矿物色 */
  swatchId?: string;
  defaultSwatchId?: string;
  onSwatchChange?: (id: string) => void;
  frameTitle?: string;
  frameCaption?: string;
  format?: GongbiFormat;
}

/**
 * 品牌叙事对页：左侧装裱画心与矿物色号，右侧故事和器物参数。
 */
export function AtelierEditorialSplit({
  title,
  paragraphs = [],
  specs = [],
  swatches = [],
  swatchId: swatchProp,
  defaultSwatchId,
  onSwatchChange,
  frameTitle,
  frameCaption,
  format = "album",
  className,
  ...props
}: AtelierEditorialSplitProps) {
  const [inner, setInner] = React.useState(defaultSwatchId ?? swatches[0]?.id ?? "");
  const swatchId = swatchProp ?? inner;
  const swatch = swatches.find((item) => item.id === swatchId) ?? swatches[0];

  const select = (id: string) => {
    if (swatchProp === undefined) setInner(id);
    onSwatchChange?.(id);
  };

  return (
    <section className={cn("@container grid min-w-0 items-start gap-8 @[840px]:grid-cols-2", className)} {...props}>
      <div className="min-w-0 space-y-3">
        <GongbiFrame format={format} title={frameTitle} caption={frameCaption ?? (swatch ? `${swatch.name} · ${swatch.code}` : undefined)}>
          <div className="h-full w-full" style={{ background: swatch?.color ?? "var(--oriental-mount-paper, #EDE4CF)" }} />
        </GongbiFrame>
        {swatches.length > 0 && (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="矿物色">
            {swatches.map((item) => {
              const checked = item.id === swatch?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => select(item.id)}
                  className={cn(
                    "inline-flex h-8 items-center gap-2 rounded-full border px-2.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    checked ? "border-accent bg-surface text-fg" : "border-line text-fg-secondary"
                  )}
                >
                  <span aria-hidden="true" className="size-3 rounded-full border border-line" style={{ background: item.color }} />
                  <span>{item.name}</span>
                  <span className="font-mono-num text-fg-muted">{item.code}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-4">
        {title && <h2 className="text-balance text-2xl font-medium tracking-tight text-fg">{title}</h2>}
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-sm leading-relaxed text-fg-secondary">
            {paragraph}
          </p>
        ))}
        {specs.length > 0 && (
          <dl className="grid grid-cols-2 gap-3 rounded-panel border border-line bg-surface p-3 text-sm">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-[11px] text-fg-muted">{spec.label}</dt>
                <dd className="mt-0.5 font-mono-num text-fg">{spec.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
