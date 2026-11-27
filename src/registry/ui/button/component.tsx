"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "ui-btn outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-45",
  {
    variants: {
      variant: {
        surface: "ui-btn-default",
        dark: "ui-btn-solid",
        accent: "ui-btn-accent",
        clear: "ui-btn-default bg-transparent",
        ghost: "ui-btn-ghost",
        danger: "ui-btn-danger",
      },
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-4 text-xs",
        lg: "h-control-lg px-5 text-sm",
        "icon-sm": "h-control-sm w-control-sm p-0",
        icon: "h-control-md w-control-md p-0",
      },
      radius: {
        rect: "rounded-[8px]",
        pill: "rounded-pill",
      },
    },
    defaultVariants: {
      variant: "surface",
      size: "md",
      radius: "rect",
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
  variant = "surface",
  size = "md",
  radius = "rect",
  loading = false,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, radius }), className)}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
