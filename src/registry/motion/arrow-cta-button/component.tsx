"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/** 五个箭头由浓到淡 */
const TRAIL = [1, 0.78, 0.54, 0.32, 0.16] as const;

function DottedChevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 28" fill="none" aria-hidden="true" className={cn("h-[calc(var(--tile)*0.46)] w-[calc(var(--tile)*0.33)]", className)}>
      {[
        [4, 4],
        [10, 9],
        [16, 14],
        [10, 19],
        [4, 24],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.2} fill="currentColor" />
      ))}
    </svg>
  );
}

export const arrowCtaButtonVariants = cva(
  "group relative inline-flex select-none items-center overflow-hidden rounded-pill bg-inverse font-medium text-fg-inverse outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas aria-disabled:pointer-events-none aria-disabled:opacity-45 motion-reduce:active:scale-100",
  {
    variants: {
      size: {
        md: "h-12 min-w-52 text-sm [--pad:6px] [--tile:36px]",
        lg: "h-16 min-w-72 text-lg tracking-tight [--pad:6px] [--tile:52px]",
      },
      tone: {
        ink: "[--tile-bg:var(--color-canvas)] [--tile-fg:var(--color-fg)]",
        seal: "[--tile-bg:var(--color-seal)] [--tile-fg:var(--color-accent-fg)]",
      },
    },
    defaultVariants: { size: "lg", tone: "ink" },
  }
);

export interface ArrowCtaButtonProps
  extends useRender.ComponentProps<"button">,
    VariantProps<typeof arrowCtaButtonVariants> {
  /** 合并到左端伸出的小块 */
  tileClassName?: string;
  /** 合并到文字 */
  labelClassName?: string;
}

/**
 * 箭头引导按钮：悬停或键盘聚焦时，左端小块伸长成一串由浓到淡的点阵箭头，文字让位。
 * 只在能悬停的设备上响应悬停；可以经 render 渲染成链接。
 */
export function ArrowCtaButton({
  size,
  tone,
  className,
  tileClassName,
  labelClassName,
  disabled,
  type,
  render,
  ref,
  children,
  ...props
}: ArrowCtaButtonProps) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-[var(--pad)] z-10 overflow-hidden rounded-pill bg-[var(--tile-bg)] text-[var(--tile-fg)]",
          "[clip-path:inset(0_calc(100%_-_var(--tile))_0_0_round_9999px)] group-hover:[clip-path:inset(0_0_0_0_round_9999px)] group-focus-visible:[clip-path:inset(0_0_0_0_round_9999px)]",
          "transition-[clip-path] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          tileClassName
        )}
      >
        <span className="absolute inset-y-0 left-0 grid w-[var(--tile)] place-items-center transition-opacity duration-100 group-hover:opacity-0 group-focus-visible:opacity-0">
          <DottedChevron />
        </span>
        <span className="absolute inset-0 flex items-center justify-around px-3">
          {TRAIL.map((strength, index) => (
            <span
              key={strength}
              style={{ "--strength": strength, "--delay": `${40 + index * 25}ms` } as React.CSSProperties}
              className={cn(
                "inline-grid -translate-x-1.5 place-items-center opacity-0 transition-[opacity,translate] delay-0 duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "group-hover:translate-x-0 group-hover:opacity-[var(--strength)] group-hover:delay-[var(--delay)]",
                "group-focus-visible:translate-x-0 group-focus-visible:opacity-[var(--strength)] group-focus-visible:delay-[var(--delay)]",
                "motion-reduce:translate-x-0 motion-reduce:transition-[opacity] motion-reduce:group-hover:delay-0 motion-reduce:group-focus-visible:delay-0"
              )}
            >
              <DottedChevron />
            </span>
          ))}
        </span>
      </span>
      <span
        className={cn(
          "relative ml-[calc(var(--tile)+var(--pad)+1rem)] mr-6 whitespace-nowrap transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "group-hover:translate-x-1.5 group-hover:opacity-0 group-focus-visible:translate-x-1.5 group-focus-visible:opacity-0 motion-reduce:translate-x-0",
          labelClassName
        )}
      >
        {children}
      </span>
    </>
  );

  const defaultProps: useRender.ElementProps<"button"> = {
    type: render ? type : (type ?? "button"),
    disabled: render ? undefined : disabled,
    "aria-disabled": disabled || undefined,
    className: cn(arrowCtaButtonVariants({ size, tone }), className),
    children: content,
  };

  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(defaultProps, props),
  });
}
