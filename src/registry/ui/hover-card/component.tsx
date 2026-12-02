"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";

export const HoverCard = BasePreviewCard.Root;

export const hoverCardContentVariants = cva(
  [
    "relative rounded-[14px] border border-line-strong bg-surface/96 backdrop-blur-md text-fg shadow-popover outline-none",
    "origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "data-[starting-style]:opacity-0 data-[starting-style]:scale-95",
    "data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "w-60 p-3",
        md: "w-72 p-4",
        lg: "w-84 p-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

function HoverCardArrowSvg() {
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

export interface HoverCardTriggerProps
  extends Omit<BasePreviewCard.Trigger.Props, "className"> {
  className?: string;
  ref?: React.Ref<HTMLAnchorElement>;
}

export function HoverCardTrigger({
  className,
  delay = 280,
  closeDelay = 180,
  ...props
}: HoverCardTriggerProps) {
  return (
    <BasePreviewCard.Trigger
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        "inline-flex items-center gap-1 font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/35 rounded-[4px]",
        className
      )}
      {...props}
    />
  );
}

export interface HoverCardContentProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BasePreviewCard.Popup>,
      "className"
    >,
    VariantProps<typeof hoverCardContentVariants> {
  className?: string;
  side?: React.ComponentProps<typeof BasePreviewCard.Positioner>["side"];
  align?: React.ComponentProps<typeof BasePreviewCard.Positioner>["align"];
  sideOffset?: number;
  showArrow?: boolean;
}

export function HoverCardContent({
  className,
  size = "md",
  side = "bottom",
  align = "center",
  sideOffset = 8,
  showArrow = true,
  children,
  ref,
  ...props
}: HoverCardContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  return (
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-[var(--z-popover)] outline-none"
      >
        <BasePreviewCard.Popup
          ref={mergeNodeRef(popupRef, ref)}
          onPointerDownCapture={blockEndingPointer}
          className={cn(hoverCardContentVariants({ size }), className)}
          {...props}
        >
          {showArrow && (
            <BasePreviewCard.Arrow className="data-[side=bottom]:top-[-7px] data-[side=top]:bottom-[-7px] data-[side=top]:rotate-180 data-[side=left]:right-[-11px] data-[side=left]:rotate-90 data-[side=right]:left-[-11px] data-[side=right]:-rotate-90">
              <HoverCardArrowSvg />
            </BasePreviewCard.Arrow>
          )}
          {children}
        </BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}
