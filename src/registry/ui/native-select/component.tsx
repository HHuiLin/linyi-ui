"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface NativeSelectProps
  extends Omit<React.ComponentPropsWithRef<"select">, "size"> {
  /** 控件高度，跟输入框的三档对齐 */
  size?: "sm" | "md" | "lg";
  /** 从有效变成错误时，外框横向轻晃一次 */
  invalid?: boolean;
  /** 外层定位盒的类名，选择框本身用 className */
  wrapperClassName?: string;
}

export function NativeSelect({
  className,
  wrapperClassName,
  size = "md",
  invalid = false,
  disabled,
  ref,
  ...props
}: NativeSelectProps) {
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
      data-slot="native-select-wrapper"
      data-size={size}
      data-invalid={invalid ? "true" : undefined}
      className={cn(
        "relative w-fit max-w-full has-[select:disabled]:opacity-50",
        shake && "ui-input-shake",
        wrapperClassName
      )}
    >
      <select
        ref={ref}
        data-slot="native-select"
        data-size={size}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          "ui-native-select h-control-md w-full min-w-36 appearance-none rounded-control border border-line bg-surface py-0 pr-8 pl-3 text-xs text-fg outline-none",
          "focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/35",
          "disabled:pointer-events-none disabled:cursor-not-allowed",
          "data-[size=sm]:h-control-sm data-[size=lg]:h-control-lg data-[size=lg]:text-sm",
          invalid && "border-danger focus-visible:border-danger focus-visible:ring-danger/30",
          className
        )}
        {...props}
      />
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-fg-muted"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  );
}

export function NativeSelectOption({
  className,
  ...props
}: React.ComponentPropsWithRef<"option">) {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  );
}

export function NativeSelectOptGroup({
  className,
  ...props
}: React.ComponentPropsWithRef<"optgroup">) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  );
}
