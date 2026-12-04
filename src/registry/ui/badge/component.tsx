import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center justify-center gap-1.5 font-medium leading-none whitespace-nowrap rounded-badge border transition-colors",
  {
    variants: {
      variant: {
        neutral: "bg-well text-fg-secondary border-line",
        accent: "bg-accent-soft text-accent border-accent-border",
        success: "bg-success-soft text-success border-success-border",
        warning: "bg-warning-soft text-warning border-warning-border",
        danger: "bg-danger-soft text-danger border-danger-border",
        info: "bg-info-soft text-info border-info-border",
        outline: "bg-transparent text-fg border-line-strong",
      },
      size: {
        sm: "px-1.5 py-1 text-[10px]",
        md: "px-2.5 py-1 text-xs rounded-pill",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  }
);

const DOT_TONES = {
  neutral: "bg-fg-muted",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  outline: "bg-fg",
} as const;

export interface BadgeProps
  extends React.ComponentPropsWithRef<"span">,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  pulse?: boolean;
}

export function Badge({
  className,
  variant = "neutral",
  size = "md",
  dot = false,
  pulse = false,
  children,
  ...props
}: BadgeProps) {
  const dotClass = DOT_TONES[variant ?? "neutral"];

  return (
    <span
      data-slot="badge"
      data-variant={variant ?? "neutral"}
      data-size={size ?? "md"}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {dot && (
        <span className="relative flex w-1.5 h-1.5 flex-shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={cn(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-55",
                dotClass
              )}
            />
          )}
          <span className={cn("relative inline-flex rounded-full w-1.5 h-1.5", dotClass)} />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
