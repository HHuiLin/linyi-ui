import type { ComponentPropsWithRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SpinnerProps extends ComponentPropsWithRef<"svg"> {
  /** 读屏时朗读的状态。装饰用时改传 decorative */
  label?: string;
  /** 放进已有名字的按钮里时关掉读屏，避免说两遍 */
  decorative?: boolean;
}

export function Spinner({
  className,
  label = "正在加载",
  decorative = false,
  ...props
}: SpinnerProps) {
  if (decorative) {
    return (
      <Loader2
        aria-hidden="true"
        className={cn("size-4 animate-spin motion-reduce:animate-none", className)}
        {...props}
      />
    );
  }

  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cn("size-4 animate-spin motion-reduce:animate-none text-fg-secondary", className)}
      {...props}
    />
  );
}
