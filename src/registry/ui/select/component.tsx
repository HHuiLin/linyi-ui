"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";
import { SlidingHighlightBar, useSlidingHighlight } from "@/components/ui/menu-highlight";

export const Select = BaseSelect.Root;
export const SelectGroup = BaseSelect.Group;
export const SelectValue = BaseSelect.Value;

export const selectTriggerVariants = cva(
  "ui-focus-ring ui-invalid-ring ui-disabled inline-flex w-full items-center justify-between gap-2 rounded-control border border-line-strong bg-surface text-fg transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer hover:border-fg/30",
  {
    variants: {
      size: {
        sm: "h-control-sm px-3 text-xs",
        md: "h-control-md px-3.5 text-xs",
        lg: "h-control-lg px-4 text-sm",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SelectTriggerProps
  extends React.ComponentPropsWithRef<typeof BaseSelect.Trigger>,
    VariantProps<typeof selectTriggerVariants> {
  placeholder?: string;
}

export function SelectTrigger({
  className,
  size = "md",
  children,
  ...props
}: SelectTriggerProps) {
  const resolvedSize = size ?? "md";
  return (
    <BaseSelect.Trigger
      data-slot="select-trigger"
      data-size={resolvedSize}
      className={cn(selectTriggerVariants({ size: resolvedSize }), className)}
      {...props}
    >
      <span className="truncate text-left">{children}</span>
      <BaseSelect.Icon
        data-slot="select-icon"
        className="flex-shrink-0 text-fg-muted transition-transform duration-150 data-[popup-open]:rotate-180"
      >
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}

export interface SelectContentProps
  extends React.ComponentPropsWithRef<typeof BaseSelect.Popup> {
  sideOffset?: number;
  align?: React.ComponentProps<typeof BaseSelect.Positioner>["align"];
}

export function SelectContent({
  className,
  sideOffset = 6,
  align = "start",
  children,
  ref,
  ...props
}: SelectContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  const { containerRef, highlightRef } = useSlidingHighlight<HTMLDivElement>();
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        data-slot="select-positioner"
        sideOffset={sideOffset}
        align={align}
        alignItemWithTrigger={false}
        className="z-[var(--z-popover)] outline-none"
      >
        <BaseSelect.Popup
          ref={mergeNodeRef(popupRef, ref)}
          data-slot="select-content"
          onPointerDownCapture={blockEndingPointer}
          className={cn(
            "ui-select-grow min-w-[var(--anchor-width)] max-h-[260px] overflow-y-auto rounded-[14px] border border-line-strong bg-surface/95 p-1.5 text-fg shadow-popover backdrop-blur-md outline-none",
            className
          )}
          {...props}
        >
          <BaseSelect.List
            ref={containerRef}
            data-slot="select-list"
            className="ui-menu-list relative space-y-0.5 outline-none"
          >
            <SlidingHighlightBar highlightRef={highlightRef} />
            {children}
          </BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

export function SelectLabel({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseSelect.GroupLabel>) {
  return (
    <BaseSelect.GroupLabel
      data-slot="select-label"
      className={cn("relative z-10 px-2.5 py-1.5 font-mono-num text-[10px] text-fg-muted select-none", className)}
      {...props}
    />
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof BaseSelect.Item>) {
  return (
    <BaseSelect.Item
      data-slot="select-item"
      className={cn(
        "ui-disabled relative z-10 flex min-h-control-sm w-full cursor-pointer select-none items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-xs text-fg outline-none transition-colors",
        "data-[highlighted]:bg-well data-[selected]:font-medium",
        className
      )}
      {...props}
    >
      <BaseSelect.ItemText className="truncate">{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator
        data-slot="select-item-indicator"
        className="flex-shrink-0 text-accent"
      >
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}

export function SelectSeparator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseSelect.Separator>) {
  return (
    <BaseSelect.Separator
      data-slot="select-separator"
      className={cn("relative z-10 my-1 h-px bg-line", className)}
      {...props}
    />
  );
}
