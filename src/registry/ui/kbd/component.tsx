import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/cn";

export function Kbd({ className, ...props }: ComponentPropsWithRef<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-[5px] border border-line bg-well px-1 text-[11px] font-medium text-fg-secondary select-none",
        className
      )}
      {...props}
    />
  );
}

export function KbdGroup({ className, ...props }: ComponentPropsWithRef<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
}
