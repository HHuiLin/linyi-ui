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
  /** 校验通过时在右侧画出对勾。已传入 trailing 时，对勾排在它前面 */
  success?: boolean;
}

export function Input({
  className,
  containerClassName,
  variant = "surface",
  size = "md",
  invalid = false,
  success = false,
  leading,
  trailing,
  disabled,
  ...props
}: InputProps) {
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
      data-slot="input"
      data-variant={variant ?? "surface"}
      data-size={size ?? "md"}
      data-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-success={success && !invalid ? "true" : undefined}
      className={cn(
        "ui-focus-within ui-invalid-ring",
        inputContainerVariants({ variant, size, invalid }),
        shake && "ui-input-shake",
        containerClassName
      )}
    >
      {leading && (
        <span data-slot="input-leading" className="flex items-center text-fg-muted flex-shrink-0" aria-hidden="true">
          {leading}
        </span>
      )}
      <BaseInput
        data-slot="input-control"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full min-w-0 flex-1 bg-transparent text-inherit placeholder:text-fg-muted outline-none focus-visible:outline-none disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      {success && !invalid ? (
        <span className="flex items-center text-success flex-shrink-0" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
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
        </span>
      ) : null}
      {trailing && <span className="flex items-center flex-shrink-0">{trailing}</span>}
    </div>
  );
}
