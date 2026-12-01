"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { playSound } from "@/lib/sound";

export const ratingVariants = cva(
  "inline-flex items-center rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-45",
  {
    variants: {
      size: {
        sm: "gap-0.5 [--rating-icon:0.875rem]",
        md: "gap-1 [--rating-icon:1.125rem]",
        lg: "gap-1 [--rating-icon:1.5rem]",
      },
      tone: {
        accent: "[--rating-fill:var(--color-accent)]",
        warning: "[--rating-fill:var(--color-warning)]",
        ink: "[--rating-fill:var(--color-fg)]",
      },
    },
    defaultVariants: { size: "md", tone: "warning" },
  }
);

export interface RatingProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onChange" | "defaultValue">,
    VariantProps<typeof ratingVariants> {
  /** 受控分值 */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** 满分，默认 5 */
  max?: number;
  /** 允许半星 */
  allowHalf?: boolean;
  /** 再次点击当前分值时清零，默认开启 */
  allowClear?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  /** 改分时播放轻触音效，默认开启 */
  sound?: boolean;
  /** 自定义图标组件，默认星形 */
  icon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  /** 读屏文字，默认「3.5 星，满分 5 星」 */
  getValueText?: (value: number, max: number) => string;
}

const defaultValueText = (value: number, max: number) => `${value} 星，满分 ${max} 星`;

export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  allowHalf = false,
  allowClear = true,
  readOnly = false,
  disabled = false,
  sound = true,
  icon: Icon = Star,
  getValueText = defaultValueText,
  size,
  tone,
  className,
  onKeyDown,
  onPointerLeave,
  ...props
}: RatingProps) {
  const step = allowHalf ? 0.5 : 1;
  const clamp = React.useCallback(
    (n: number) => Math.min(max, Math.max(0, Math.round(n / step) * step)),
    [max, step]
  );
  const [inner, setInner] = React.useState(() => clamp(defaultValue));
  const value = valueProp === undefined ? inner : clamp(valueProp);
  const [hover, setHover] = React.useState<number | null>(null);
  const interactive = !readOnly && !disabled;
  const shown = interactive && hover !== null ? hover : value;

  const commit = (next: number) => {
    const v = clamp(next);
    if (v === value) return;
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
    if (sound) playSound("tap", { pitch: 0.8 + (v / max) * 0.5, volume: 0.4 });
  };

  const valueFromPointer = (event: React.MouseEvent<HTMLElement>, index: number) => {
    if (!allowHalf) return index + 1;
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX - rect.left < rect.width / 2 ? index + 0.5 : index + 1;
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={getValueText(value, max)}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      className={cn(ratingVariants({ size, tone }), interactive && "cursor-pointer", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !interactive) return;
        let next: number | null = null;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") next = value + step;
        else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = value - step;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = max;
        else if (/^[0-9]$/.test(event.key) && Number(event.key) <= max) next = Number(event.key);
        if (next === null) return;
        event.preventDefault();
        commit(next);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHover(null);
      }}
      {...props}
    >
      {Array.from({ length: max }, (_, index) => {
        const fill = Math.min(1, Math.max(0, shown - index));
        return (
          <span
            key={index}
            aria-hidden="true"
            className="relative inline-flex shrink-0"
            style={{ width: "var(--rating-icon)", height: "var(--rating-icon)" }}
            onPointerMove={(event) => {
              if (!interactive || event.pointerType === "touch") return;
              const v = valueFromPointer(event, index);
              if (v !== hover) setHover(v);
            }}
            onClick={(event) => {
              if (!interactive) return;
              const v = valueFromPointer(event, index);
              commit(allowClear && v === value ? 0 : v);
            }}
          >
            <Icon className="absolute inset-0 size-full text-line-strong" />
            <Icon
              className="absolute inset-0 size-full fill-current transition-[clip-path] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              style={{
                color: "var(--rating-fill)",
                clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}
