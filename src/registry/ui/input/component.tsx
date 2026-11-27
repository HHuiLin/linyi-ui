"use client";

import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const inputContainerVariants = cva(
  "flex items-center gap-2 w-full rounded-control border transition-colors text-fg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35 has-[:focus-visible]:border-accent has-[:disabled]:opacity-50 has-[:disabled]:cursor-not-allowed",
  {
    variants: {
      variant: {
        surface: "bg-surface border-line hover:border-line-strong",
        well: "bg-well border-line-well hover:border-line-strong",
        ghost: "bg-transparent border-transparent hover:bg-well/70",
      },
      size: {
        sm: "h-control-sm px-2.5 text-xs",
        md: "h-control-md px-3 text-xs",
        lg: "h-control-lg px-3.5 text-sm",
      },
      invalid: {
        true: "border-danger hover:border-danger has-[:focus-visible]:border-danger has-[:focus-visible]:ring-danger/30",
        false: "",
      },
    },
    defaultVariants: {
      variant: "surface",
      size: "md",
      invalid: false,
    },
  }
);

export interface InputProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseInput>, "size">,
    VariantProps<typeof inputContainerVariants> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  containerClassName?: string;
}

export function Input({
  className,
  containerClassName,
  variant = "surface",
  size = "md",
  invalid = false,
  leading,
  trailing,
  disabled,
  ...props
}: InputProps) {
  return (
    <div
      data-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn(inputContainerVariants({ variant, size, invalid }), containerClassName)}
    >
      {leading && (
        <span className="flex items-center text-fg-muted flex-shrink-0" aria-hidden="true">
          {leading}
        </span>
      )}
      <BaseInput
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full min-w-0 flex-1 bg-transparent text-inherit placeholder:text-fg-muted outline-none focus-visible:outline-none disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      {trailing && <span className="flex items-center flex-shrink-0">{trailing}</span>}
    </div>
  );
}
