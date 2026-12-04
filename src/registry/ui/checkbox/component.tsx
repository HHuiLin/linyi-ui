"use client";

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const checkboxVariants = cva(
  [
    "group relative inline-flex shrink-0 items-center justify-center border cursor-pointer select-none outline-none",
    "bg-surface border-line-strong text-accent-fg",
    "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "hover:not([data-disabled]):border-fg/40",
    "active:not([data-disabled]):scale-[0.94]",
    "focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
    "data-[checked]:bg-accent data-[checked]:border-accent data-[checked]:hover:not([data-disabled]):bg-accent-hover data-[checked]:hover:not([data-disabled]):border-accent-hover",
    "data-[indeterminate]:bg-accent data-[indeterminate]:border-accent data-[indeterminate]:hover:not([data-disabled]):bg-accent-hover data-[indeterminate]:hover:not([data-disabled]):border-accent-hover",
    "data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-4 rounded-[5px]",
        md: "size-[18px] rounded-[5px]",
        lg: "size-5 rounded-[6px]",
      },
      invalid: {
        true: "border-danger hover:not([data-disabled]):border-danger focus-visible:ring-danger/30 data-[checked]:bg-danger data-[checked]:border-danger data-[indeterminate]:bg-danger data-[indeterminate]:border-danger",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
);

export const checkboxIndicatorVariants = cva(
  [
    "flex items-center justify-center text-current pointer-events-none",
    "transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "data-[starting-style]:opacity-0 data-[starting-style]:scale-90",
    "data-[ending-style]:opacity-0 data-[ending-style]:scale-90",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "[&>svg]:size-3",
        md: "[&>svg]:size-3.5",
        lg: "[&>svg]:size-3.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const checkboxGroupVariants = cva("flex", {
  variants: {
    orientation: {
      vertical: "flex-col gap-2.5",
      horizontal: "flex-row flex-wrap items-center gap-4",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

export const checkboxCardVariants = cva(
  [
    "flex items-start gap-3 rounded-well border px-3.5 py-3 cursor-pointer select-none",
    "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "has-[[data-checked]]:border-accent has-[[data-checked]]:bg-accent-soft/55",
    "has-[[data-indeterminate]]:border-accent has-[[data-indeterminate]]:bg-accent-soft/55",
    "has-[[data-disabled]]:opacity-50 has-[[data-disabled]]:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      variant: {
        surface: "bg-surface border-line hover:border-line-strong",
        well: "bg-well border-line-well hover:border-line-strong",
      },
      invalid: {
        true: "border-danger hover:border-danger has-[[data-checked]]:border-danger has-[[data-checked]]:bg-danger-soft/55",
        false: "",
      },
    },
    defaultVariants: {
      variant: "surface",
      invalid: false,
    },
  }
);

export interface CheckboxProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseCheckbox.Root>, "className">,
    VariantProps<typeof checkboxVariants> {
  className?: string;
}

export function Checkbox({
  className,
  size = "md",
  invalid = false,
  ...props
}: CheckboxProps) {
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      data-size={size ?? "md"}
      aria-invalid={invalid || undefined}
      data-invalid={invalid ? "true" : undefined}
      className={cn("ui-focus-ring ui-invalid-ring ui-disabled", checkboxVariants({ size, invalid }), className)}
      {...props}
    >
      <BaseCheckbox.Indicator data-slot="checkbox-indicator" className={checkboxIndicatorVariants({ size })}>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="group-data-[indeterminate]:hidden"
        >
          <path
            d="M3.2 8.3 6.5 11.5 12.8 4.7"
            pathLength={1}
            className="ui-check-draw"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="hidden group-data-[indeterminate]:block"
        >
          <path
            d="M4 8 H12"
            pathLength={1}
            className="ui-check-draw"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}

export interface CheckboxGroupProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseCheckboxGroup>, "className">,
    VariantProps<typeof checkboxGroupVariants> {
  className?: string;
}

export function CheckboxGroup({
  className,
  orientation = "vertical",
  ...props
}: CheckboxGroupProps) {
  return (
    <BaseCheckboxGroup
      data-slot="checkbox-group"
      data-orientation={orientation ?? "vertical"}
      className={cn(checkboxGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

export interface CheckboxCardProps
  extends CheckboxProps,
    VariantProps<typeof checkboxCardVariants> {
  label: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  cardClassName?: string;
}

export function CheckboxCard({
  label,
  description,
  trailing,
  variant = "surface",
  invalid = false,
  size = "md",
  cardClassName,
  className,
  ...props
}: CheckboxCardProps) {
  return (
    <label
      data-slot="checkbox-card"
      data-variant={variant ?? "surface"}
      data-size={size ?? "md"}
      className={cn(checkboxCardVariants({ variant, invalid }), cardClassName)}
    >
      <Checkbox
        size={size}
        invalid={invalid}
        className={cn("mt-0.5", className)}
        {...props}
      />
      <span className="flex-1 min-w-0">
        <span className="block text-xs font-medium text-fg leading-snug">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[11px] text-fg-secondary leading-relaxed">
            {description}
          </span>
        )}
      </span>
      {trailing && (
        <span className="shrink-0 text-[11px] font-mono-num text-fg-muted">
          {trailing}
        </span>
      )}
    </label>
  );
}
