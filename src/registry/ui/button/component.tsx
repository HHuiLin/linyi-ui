"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        clear: "lg-btn lg-clear",
        dark: "lg-btn lg-dark",
        accent: "lg-btn lg-accent",
        surface: "tactile text-fg",
        ghost: "tactile-ghost bg-transparent text-fg-secondary hover:text-fg",
        danger:
          "bg-danger-soft text-danger border border-danger-border shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_2px_rgba(0,0,0,0.06)] hover:bg-danger hover:text-accent-fg hover:-translate-y-px active:translate-y-0 active:scale-[0.975] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] transition-all duration-200",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4 text-xs",
        lg: "h-control-lg px-5 text-sm",
        "icon-sm": "h-control-sm w-control-sm p-0",
        icon: "h-control-md w-control-md p-0",
      },
      radius: {
        pill: "rounded-pill",
        rect: "rounded-well",
      },
    },
    defaultVariants: {
      variant: "clear",
      size: "md",
      radius: "pill",
    },
  }
);

export interface ButtonProps
  extends React.ComponentPropsWithRef<"button">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export function Button({
  className,
  variant = "clear",
  size = "md",
  radius = "pill",
  loading = false,
  disabled,
  type = "button",
  onPointerMove,
  children,
  ...props
}: ButtonProps) {
  const isOptical = variant === "clear" || variant === "dark" || variant === "accent";

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isOptical && !disabled && !loading) {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        e.currentTarget.style.setProperty(
          "--mx",
          `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`
        );
        e.currentTarget.style.setProperty(
          "--my",
          `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`
        );
      }
    }
    onPointerMove?.(e);
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onPointerMove={handlePointerMove}
      className={cn(buttonVariants({ variant, size, radius }), className)}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
