"use client";

import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { cva, type VariantProps } from "class-variance-authority";
import { Minus, MoveHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export const numberFieldGroupVariants = cva(
  [
    "inline-flex w-full items-stretch overflow-hidden rounded-control border transition-colors text-fg",
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35 has-[:focus-visible]:border-accent",
    "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      variant: {
        surface: "bg-surface border-line hover:border-line-strong",
        well: "bg-well border-line-well hover:border-line-strong",
      },
      size: {
        sm: "h-control-sm text-xs",
        md: "h-control-md text-xs",
        lg: "h-control-lg text-sm",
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

export const numberFieldStepButtonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center text-fg-secondary cursor-pointer select-none outline-none",
    "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "hover:not([data-disabled]):bg-surface-hover hover:not([data-disabled]):text-fg",
    "active:not([data-disabled]):bg-surface-active active:not([data-disabled]):scale-[0.94]",
    "data-[disabled]:opacity-35 data-[disabled]:cursor-not-allowed",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "w-8",
        md: "w-9",
        lg: "w-10",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const NumberFieldSizeContext = React.createContext<"sm" | "md" | "lg">("md");

export type NumberFieldProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Root>,
  "className"
> & {
  className?: string;
};

export function NumberField({ className, ...props }: NumberFieldProps) {
  return (
    <BaseNumberField.Root
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export type NumberFieldScrubAreaProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.ScrubArea>,
  "className"
> & {
  className?: string;
};

export function NumberFieldScrubArea({
  className,
  children,
  ...props
}: NumberFieldScrubAreaProps) {
  return (
    <BaseNumberField.ScrubArea
      className={cn(
        "inline-flex w-fit items-center gap-1.5 cursor-ew-resize select-none text-xs font-medium text-fg",
        className
      )}
      {...props}
    >
      {children}
      <BaseNumberField.ScrubAreaCursor className="drop-shadow-sm">
        <span className="inline-flex items-center justify-center rounded-pill bg-inverse px-1.5 py-0.5 text-fg-inverse">
          <MoveHorizontal className="size-3" aria-hidden="true" />
        </span>
      </BaseNumberField.ScrubAreaCursor>
    </BaseNumberField.ScrubArea>
  );
}

export interface NumberFieldGroupProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BaseNumberField.Group>,
      "className"
    >,
    VariantProps<typeof numberFieldGroupVariants> {
  className?: string;
}

export function NumberFieldGroup({
  className,
  variant = "surface",
  size = "md",
  invalid = false,
  ...props
}: NumberFieldGroupProps) {
  const resolvedSize = size ?? "md";
  return (
    <NumberFieldSizeContext.Provider value={resolvedSize}>
      <BaseNumberField.Group
        data-invalid={invalid ? "true" : undefined}
        className={cn(
          numberFieldGroupVariants({ variant, size: resolvedSize, invalid }),
          className
        )}
        {...props}
      />
    </NumberFieldSizeContext.Provider>
  );
}

export type NumberFieldDecrementProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Decrement>,
  "className"
> & {
  className?: string;
};

export function NumberFieldDecrement({
  className,
  children,
  ...props
}: NumberFieldDecrementProps) {
  const size = React.useContext(NumberFieldSizeContext);
  return (
    <BaseNumberField.Decrement
      aria-label="减少数值"
      className={cn(
        numberFieldStepButtonVariants({ size }),
        "border-r border-line",
        className
      )}
      {...props}
    >
      {children ?? <Minus className="size-3.5" aria-hidden="true" />}
    </BaseNumberField.Decrement>
  );
}

export type NumberFieldIncrementProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Increment>,
  "className"
> & {
  className?: string;
};

export function NumberFieldIncrement({
  className,
  children,
  ...props
}: NumberFieldIncrementProps) {
  const size = React.useContext(NumberFieldSizeContext);
  return (
    <BaseNumberField.Increment
      aria-label="增加数值"
      className={cn(
        numberFieldStepButtonVariants({ size }),
        "border-l border-line",
        className
      )}
      {...props}
    >
      {children ?? <Plus className="size-3.5" aria-hidden="true" />}
    </BaseNumberField.Increment>
  );
}

export type NumberFieldInputProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Input>,
  "className"
> & {
  className?: string;
};

export function NumberFieldInput({
  className,
  ...props
}: NumberFieldInputProps) {
  return (
    <BaseNumberField.Input
      className={cn(
        "w-full min-w-0 flex-1 bg-transparent px-2.5 text-center font-mono-num text-inherit outline-none focus-visible:outline-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  );
}
