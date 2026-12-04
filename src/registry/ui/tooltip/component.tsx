"use client";

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";

export const TooltipProvider = BaseTooltip.Provider;
export const Tooltip = BaseTooltip.Root;
export const TooltipTrigger = BaseTooltip.Trigger;

export const tooltipContentVariants = cva(
  "ui-overlay-grow rounded-[9px] border px-2.5 py-1.5 text-[11px] leading-snug shadow-popover outline-none",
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
  ref,
  ...props
}: TooltipContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-[var(--z-tooltip)] outline-none"
      >
        <BaseTooltip.Popup
          ref={mergeNodeRef(popupRef, ref)}
          data-slot="tooltip-content"
          data-variant={tone ?? "inverse"}
          onPointerDownCapture={blockEndingPointer}
          className={cn(tooltipContentVariants({ tone }), className)}
          {...props}
        >
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}
