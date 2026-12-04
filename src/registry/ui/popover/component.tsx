"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export const popoverContentVariants = cva(
  [
    "ui-overlay-grow relative rounded-[14px] border border-line-strong bg-surface/96 backdrop-blur-md text-fg shadow-popover outline-none",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "w-56 p-3",
        md: "w-72 p-4",
        lg: "w-88 p-5",
        auto: "w-auto p-3.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

function PopoverArrowSvg() {
  return (
    <svg
      width="16"
      height="8"
      viewBox="0 0 16 8"
      fill="none"
      aria-hidden="true"
      className="block"
    >
      <path
        d="M1 8L7.29289 1.70711C7.68342 1.31658 8.31658 1.31658 8.70711 1.70711L15 8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1"
      />
    </svg>
  );
}

export interface PopoverContentProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BasePopover.Popup>,
      "className"
    >,
    VariantProps<typeof popoverContentVariants> {
  className?: string;
  side?: React.ComponentProps<typeof BasePopover.Positioner>["side"];
  align?: React.ComponentProps<typeof BasePopover.Positioner>["align"];
  sideOffset?: number;
  showArrow?: boolean;
}

export function PopoverContent({
  className,
  size = "md",
  side = "bottom",
  align = "center",
  sideOffset = 8,
  showArrow = true,
  children,
  ref,
  ...props
}: PopoverContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-[var(--z-popover)] outline-none"
      >
        <BasePopover.Popup
          ref={mergeNodeRef(popupRef, ref)}
          data-slot="popover-content"
          data-size={size ?? "md"}
          onPointerDownCapture={blockEndingPointer}
          className={cn(popoverContentVariants({ size }), className)}
          {...props}
        >
          {showArrow && (
            <BasePopover.Arrow className="data-[side=bottom]:top-[-7px] data-[side=top]:bottom-[-7px] data-[side=top]:rotate-180 data-[side=left]:right-[-11px] data-[side=left]:rotate-90 data-[side=right]:left-[-11px] data-[side=right]:-rotate-90">
              <PopoverArrowSvg />
            </BasePopover.Arrow>
          )}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export function PopoverTitle({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof BasePopover.Title>, "className"> & {
  className?: string;
}) {
  return (
    <BasePopover.Title
      data-slot="popover-title"
      className={cn("text-xs font-semibold tracking-tight text-fg", className)}
      {...props}
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BasePopover.Description>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BasePopover.Description
      data-slot="popover-description"
      className={cn("mt-1 text-[11px] leading-relaxed text-fg-secondary", className)}
      {...props}
    />
  );
}
