"use client";

import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Button, type ButtonProps } from "@/registry/ui/button/component";

export const inputGroupVariants = cva(
  [
    "ui-input-group group/input-group relative flex w-full min-w-0 items-center rounded-control border border-line bg-surface text-fg",
    "transition-[background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "outline-none has-[:focus-visible]:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
    "has-[>textarea]:h-auto has-[>textarea]:items-stretch",
    "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col",
    "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-control-sm text-xs",
        md: "h-control-md text-xs",
        lg: "h-control-lg text-sm",
      },
      invalid: {
        true: "border-danger has-[:focus-visible]:border-danger has-[:focus-visible]:ring-danger/30",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
);

export const inputGroupAddonVariants = cva(
  "flex cursor-text items-center justify-center gap-1.5 text-fg-muted select-none",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-2.5",
        "inline-end": "order-last pr-2.5",
        "block-start": "order-first w-full justify-start px-3 pt-2",
        "block-end": "order-last w-full justify-start px-3 pb-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
);

const inputGroupButtonSize = {
  xs: "sm",
  sm: "md",
  "icon-xs": "icon-sm",
  "icon-sm": "icon",
} as const;

export interface InputGroupProps
  extends Omit<React.ComponentPropsWithRef<"div">, "size">,
    VariantProps<typeof inputGroupVariants> {
  /** 从有效变成错误时，整组横向轻晃一次 */
  invalid?: boolean;
}

export function InputGroup({
  className,
  size = "md",
  invalid = false,
  ...props
}: InputGroupProps) {
  const wasInvalid = React.useRef(invalid);
  const [shake, setShake] = React.useState(false);

  React.useEffect(() => {
    if (!invalid) {
      wasInvalid.current = false;
      return;
    }
    if (wasInvalid.current) return;
    wasInvalid.current = true;
    setShake(true);
    const id = window.setTimeout(() => setShake(false), 220);
    return () => window.clearTimeout(id);
  }, [invalid]);

  return (
    <div
      role="group"
      data-slot="input-group"
      data-size={size}
      data-invalid={invalid ? "true" : undefined}
      className={cn(
        inputGroupVariants({ size, invalid }),
        shake && "ui-input-shake",
        className
      )}
      {...props}
    />
  );
}

export type InputGroupAddonProps = React.ComponentPropsWithRef<"div"> &
  VariantProps<typeof inputGroupAddonVariants>;

export function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: InputGroupAddonProps) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const target = event.target;
        if (target instanceof Element && target.closest("button")) return;
        const field = event.currentTarget.parentElement?.querySelector("input, textarea");
        if (field instanceof HTMLElement) field.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva("shadow-none", {
  variants: {
    size: {
      xs: "px-2",
      sm: "px-2.5",
      "icon-xs": "p-0",
      "icon-sm": "p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

export type InputGroupButtonProps = Omit<ButtonProps, "size"> &
  VariantProps<typeof inputGroupButtonVariants>;

export function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: InputGroupButtonProps) {
  return (
    <Button
      type={type}
      variant={variant}
      size={inputGroupButtonSize[size ?? "xs"]}
      data-size={size}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  );
}

export function InputGroupText({
  className,
  ...props
}: React.ComponentPropsWithRef<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex items-center gap-1.5 text-fg-muted [&_svg]:pointer-events-none",
        className
      )}
      {...props}
    />
  );
}

export function InputGroupInput({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseInput>) {
  return (
    <BaseInput
      data-slot="input-group-control"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-fg-muted focus-visible:outline-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  );
}

export function InputGroupTextarea({
  className,
  ...props
}: React.ComponentPropsWithRef<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        "min-h-16 w-full min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-inherit outline-none placeholder:text-fg-muted focus-visible:outline-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  );
}
