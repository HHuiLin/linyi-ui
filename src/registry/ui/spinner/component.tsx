import type { ComponentPropsWithRef } from "react";
import { Loader2 } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const spinnerVariants = cva("inline-block shrink-0", {
  variants: {
    size: {
      sm: "size-3.5",
      md: "size-4",
      lg: "size-5",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface SpinnerProps
  extends ComponentPropsWithRef<"svg">,
    VariantProps<typeof spinnerVariants> {
  /** 加载节奏形态：圆环旋转、三点跳动、柱形律动、呼吸波纹 */
  variant?: "ring" | "dots" | "bars" | "pulse";
  /** 读屏时朗读的状态。装饰用时改传 decorative */
  label?: string;
  /** 放进已有名字的按钮里时关掉读屏，避免说两遍 */
  decorative?: boolean;
}

export function Spinner({
  className,
  variant = "ring",
  size = "md",
  label = "正在加载",
  decorative = false,
  ...props
}: SpinnerProps) {
  const resolvedSize = size ?? "md";
  const a11yProps = decorative
    ? { "aria-hidden": true as const }
    : { role: "status" as const, "aria-label": label };
  const toneClass = decorative ? undefined : "text-fg-secondary";

  if (variant === "dots") {
    return (
      <svg
        data-slot="spinner"
        data-variant="dots"
        data-size={resolvedSize}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cn(spinnerVariants({ size: resolvedSize }), toneClass, className)}
        {...a11yProps}
        {...props}
      >
        <circle cx="5" cy="12" r="2.2" className="ui-spinner-dot" style={{ animationDelay: "0ms" }} />
        <circle cx="12" cy="12" r="2.2" className="ui-spinner-dot" style={{ animationDelay: "140ms" }} />
        <circle cx="19" cy="12" r="2.2" className="ui-spinner-dot" style={{ animationDelay: "280ms" }} />
      </svg>
    );
  }

  if (variant === "bars") {
    return (
      <svg
        data-slot="spinner"
        data-variant="bars"
        data-size={resolvedSize}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cn(spinnerVariants({ size: resolvedSize }), toneClass, className)}
        {...a11yProps}
        {...props}
      >
        <rect x="3.5" y="6" width="3" height="12" rx="1.5" className="ui-spinner-bar" style={{ animationDelay: "0ms" }} />
        <rect x="10.5" y="6" width="3" height="12" rx="1.5" className="ui-spinner-bar" style={{ animationDelay: "140ms" }} />
        <rect x="17.5" y="6" width="3" height="12" rx="1.5" className="ui-spinner-bar" style={{ animationDelay: "280ms" }} />
      </svg>
    );
  }

  if (variant === "pulse") {
    return (
      <svg
        data-slot="spinner"
        data-variant="pulse"
        data-size={resolvedSize}
        viewBox="0 0 24 24"
        fill="none"
        className={cn(spinnerVariants({ size: resolvedSize }), toneClass, className)}
        {...a11yProps}
        {...props}
      >
        <circle
          cx="12"
          cy="12"
          r="7"
          stroke="currentColor"
          strokeWidth="2"
          className="ui-spinner-pulse"
          style={{ transformOrigin: "12px 12px" }}
        />
        <circle cx="12" cy="12" r="3.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <Loader2
      data-slot="spinner"
      data-variant="ring"
      data-size={resolvedSize}
      className={cn(
        spinnerVariants({ size: resolvedSize }),
        "animate-spin motion-reduce:animate-none",
        toneClass,
        className
      )}
      {...a11yProps}
      {...props}
    />
  );
}
