"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "ui-btn ui-focus-ring ui-disabled touch-manipulation [&_svg:not([class*='size-']):not([class*='w-'])]:size-4 [&_svg[data-icon=inline-start]]:-ml-0.5 [&_svg[data-icon=inline-end]]:-mr-0.5",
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
        sm: "h-control-sm px-3 has-[>svg]:px-2.5 text-xs",
        md: "h-control-md px-4 has-[>svg]:px-3 text-xs",
        lg: "h-control-lg px-5 has-[>svg]:px-4 text-sm",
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
  extends useRender.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

/** 按钮组把尺寸写在组上，组内没单独写尺寸的按钮读这里。 */
export const ButtonGroupContext = React.createContext<{
  size?: NonNullable<ButtonProps["size"]>;
} | null>(null);

export function Button({
  className,
  variant = "surface",
  size,
  radius = "rect",
  loading = false,
  disabled,
  type,
  render,
  ref,
  children,
  ...props
}: ButtonProps) {
  const group = React.useContext(ButtonGroupContext);
  const resolvedSize = size ?? group?.size ?? "md";
  const isDisabled = Boolean(disabled || loading);

  const content =
    loading || children !== undefined ? (
      <>
        {loading && (
          <Loader2
            className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none flex-shrink-0"
            aria-hidden="true"
          />
        )}
        {children}
      </>
    ) : undefined;

  const resolvedVariant = variant ?? "surface";
  const defaultProps = {
    type: render ? type : (type ?? "button"),
    disabled: render ? undefined : isDisabled,
    "aria-disabled": isDisabled || undefined,
    "aria-busy": loading || undefined,
    "data-slot": "button",
    "data-variant": resolvedVariant,
    "data-size": resolvedSize,
    className: cn(buttonVariants({ variant: resolvedVariant, size: resolvedSize, radius }), className),
    ...(content !== undefined ? { children: content } : {}),
  } as useRender.ElementProps<"button">;

  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(defaultProps, props),
  });
}
