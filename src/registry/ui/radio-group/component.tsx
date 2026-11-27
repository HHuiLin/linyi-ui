"use client";

import * as React from "react";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

interface RadioGroupContextValue {
  invalid?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({});

export const radioGroupVariants = cva("flex", {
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

export const radioItemVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center rounded-pill border cursor-pointer select-none outline-none",
    "bg-surface border-line-strong text-accent-fg",
    "transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "hover:not([data-disabled]):border-fg/40",
    "active:not([data-disabled]):scale-[0.94]",
    "focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
    "data-[checked]:border-accent data-[checked]:bg-accent",
    "data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-[18px]",
        lg: "size-5",
      },
      invalid: {
        true: "border-danger hover:not([data-disabled]):border-danger focus-visible:ring-danger/30 data-[checked]:border-danger data-[checked]:bg-danger",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
);

export const radioIndicatorVariants = cva(
  [
    "block rounded-pill bg-current pointer-events-none",
    "transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "data-[starting-style]:opacity-0 data-[starting-style]:scale-50",
    "data-[ending-style]:opacity-0 data-[ending-style]:scale-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-1.5",
        md: "size-[7px]",
        lg: "size-2",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const radioCardVariants = cva(
  [
    "flex items-start gap-3 rounded-well border px-3.5 py-3 cursor-pointer select-none",
    "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "has-[[data-checked]]:border-accent has-[[data-checked]]:bg-accent-soft/55",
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

export interface RadioGroupProps<Value = string>
  extends Omit<
      BaseRadioGroup.Props<Value>,
      "className"
    >,
    VariantProps<typeof radioGroupVariants> {
  className?: string;
  invalid?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function RadioGroup<Value = string>({
  className,
  orientation = "vertical",
  invalid = false,
  ...props
}: RadioGroupProps<Value>) {
  return (
    <RadioGroupContext.Provider value={{ invalid }}>
      <BaseRadioGroup<Value>
        aria-invalid={invalid || undefined}
        data-invalid={invalid ? "true" : undefined}
        data-orientation={orientation ?? "vertical"}
        className={cn(radioGroupVariants({ orientation }), className)}
        {...props}
      />
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps<Value = string>
  extends Omit<BaseRadio.Root.Props<Value>, "className">,
    VariantProps<typeof radioItemVariants> {
  className?: string;
  ref?: React.Ref<HTMLSpanElement>;
}

export function RadioGroupItem<Value = string>({
  className,
  size = "md",
  invalid,
  ...props
}: RadioGroupItemProps<Value>) {
  const ctx = React.useContext(RadioGroupContext);
  const isInvalid = invalid ?? ctx.invalid ?? false;

  return (
    <BaseRadio.Root<Value>
      aria-invalid={isInvalid || undefined}
      data-invalid={isInvalid ? "true" : undefined}
      className={cn(radioItemVariants({ size, invalid: isInvalid }), className)}
      {...props}
    >
      <BaseRadio.Indicator className={radioIndicatorVariants({ size })} />
    </BaseRadio.Root>
  );
}

export interface RadioGroupCardProps<Value = string>
  extends RadioGroupItemProps<Value>,
    VariantProps<typeof radioCardVariants> {
  label: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  cardClassName?: string;
}

export function RadioGroupCard<Value = string>({
  label,
  description,
  trailing,
  variant = "surface",
  invalid,
  size = "md",
  cardClassName,
  className,
  ...props
}: RadioGroupCardProps<Value>) {
  const ctx = React.useContext(RadioGroupContext);
  const isInvalid = invalid ?? ctx.invalid ?? false;

  return (
    <label
      className={cn(
        radioCardVariants({ variant, invalid: isInvalid }),
        cardClassName
      )}
    >
      <RadioGroupItem<Value>
        size={size}
        invalid={isInvalid}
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
