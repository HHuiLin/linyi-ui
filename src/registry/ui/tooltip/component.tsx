"use client";

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const TooltipProvider = BaseTooltip.Provider;
export const Tooltip = BaseTooltip.Root;
export const TooltipTrigger = BaseTooltip.Trigger;

export const tooltipContentVariants = cva(
  "rounded-[9px] border px-2.5 py-1.5 text-[11px] leading-snug shadow-popover outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
  {
    variants: {
      tone: {
        inverse: "border-line-strong bg-inverse text-fg-inverse",
        surface: "border-line-strong bg-surface text-fg",
      },
    },
    defaultVariants: {
      tone: "inverse",
    },
  }
);

export interface TooltipContentProps
  extends React.ComponentPropsWithRef<typeof BaseTooltip.Popup>,
    VariantProps<typeof tooltipContentVariants> {
  side?: React.ComponentProps<typeof BaseTooltip.Positioner>["side"];
  sideOffset?: number;
}

export function TooltipContent({
  className,
  tone = "inverse",
  side = "top",
  sideOffset = 8,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-[var(--z-tooltip)] outline-none"
      >
        <BaseTooltip.Popup
          className={cn(tooltipContentVariants({ tone }), className)}
          {...props}
        >
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}
