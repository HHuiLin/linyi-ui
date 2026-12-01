"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const xuanDividerVariants = cva("flex w-full items-center", {
  variants: {
    line: {
      solid: "",
      dashed: "",
      brush: "",
    },
    spacing: {
      sm: "gap-2 py-2",
      md: "gap-3 py-4",
      lg: "gap-4 py-6",
    },
  },
  defaultVariants: { line: "brush", spacing: "md" },
});

export interface XuanDividerProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    VariantProps<typeof xuanDividerVariants> {
  /** 居中的印款文字，1–4 字 */
  seal?: string;
  /** 朱文（红字红框）或白文（红底白字） */
  sealType?: "zhu" | "bai";
  /** 居中的文字落款，与 seal 二选一 */
  label?: string;
}

function InkLine({ line, side }: { line: "solid" | "dashed" | "brush"; side: "left" | "right" }) {
  // 默认跟随主题文字色，深色预设下仍然清楚；需要固定墨色时覆盖 --oriental-divider-ink
  const ink = "var(--oriental-divider-ink, var(--fg-secondary))";
  if (line === "brush") {
    // 墨线两端渐淡，模拟一笔拖出的浓淡
    return (
      <span
        aria-hidden="true"
        className="h-[1.5px] flex-1 rounded-pill"
        style={{
          background: `linear-gradient(${side === "left" ? "to right" : "to left"}, transparent, color-mix(in oklab, ${ink} 55%, transparent) 35%, ${ink})`,
        }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex-1 border-t"
      style={{ borderTopStyle: line, borderColor: `color-mix(in oklab, ${ink} 45%, transparent)` }}
    />
  );
}

/**
 * 宣纸印款分割线：细墨线中间落一方篆章或一行题字，用于长文分节、页脚与卡片分隔。
 * 墨色、印泥与白文字色可通过 --oriental-divider-* 变量覆盖。
 */
export function XuanDivider({
  seal,
  sealType = "zhu",
  label,
  line = "brush",
  spacing,
  className,
  ...props
}: XuanDividerProps) {
  const cinnabar = "var(--oriental-divider-seal, var(--oriental-cinnabar, #C23B26))";
  const chars = seal ? [...seal].slice(0, 4) : [];
  const grid = chars.length >= 3 ? "grid-cols-2" : "grid-cols-1";
  const l = line ?? "brush";

  return (
    <div role="separator" aria-orientation="horizontal" aria-label={label ?? seal} className={cn(xuanDividerVariants({ line, spacing }), className)} {...props}>
      <InkLine line={l} side="left" />
      {chars.length > 0 && (
        <span
          aria-hidden="true"
          className={cn("grid shrink-0 place-items-center gap-px rounded-[3px] p-1 font-kai leading-none", grid)}
          style={
            sealType === "bai"
              ? { background: cinnabar, color: "var(--oriental-divider-seal-fg, #FBF8F1)", minWidth: 26, minHeight: 26 }
              : { border: `1.5px solid ${cinnabar}`, color: cinnabar, minWidth: 26, minHeight: 26 }
          }
        >
          {(chars.length === 3 ? [chars[0], chars[1], chars[2]] : chars).map((c, i) => (
            <span key={i} className={cn("text-[11px]", chars.length === 3 && i === 2 && "col-span-2")}>
              {c}
            </span>
          ))}
        </span>
      )}
      {!seal && label && (
        <span className="shrink-0 font-kai text-xs tracking-[0.3em] text-fg-secondary">{label}</span>
      )}
      <InkLine line={l} side="right" />
    </div>
  );
}
