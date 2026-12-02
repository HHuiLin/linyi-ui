"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cva, type VariantProps } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";

export const dropdownMenuItemVariants = cva(
  "relative flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs cursor-pointer select-none outline-none transition-colors data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
  {
    variants: {
      destructive: {
        true: "text-danger data-[highlighted]:bg-danger-soft",
        false: "text-fg data-[highlighted]:bg-well",
      },
    },
    defaultVariants: {
      destructive: false,
    },
  }
);

export const DropdownMenu = BaseMenu.Root;
export const DropdownMenuTrigger = BaseMenu.Trigger;
export const DropdownMenuGroup = BaseMenu.Group;

export interface DropdownMenuContentProps
  extends React.ComponentPropsWithRef<typeof BaseMenu.Popup> {
  side?: React.ComponentProps<typeof BaseMenu.Positioner>["side"];
  align?: React.ComponentProps<typeof BaseMenu.Positioner>["align"];
  sideOffset?: number;
}

export function DropdownMenuContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  children,
  ref,
  ...props
}: DropdownMenuContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-[var(--z-popover)] outline-none"
      >
        <BaseMenu.Popup
          ref={mergeNodeRef(popupRef, ref)}
          onPointerDownCapture={blockEndingPointer}
          className={cn(
            "ui-overlay-grow min-w-[196px] rounded-[14px] p-1.5 bg-surface/95 backdrop-blur-md text-fg border border-line-strong shadow-popover outline-none",
            className
          )}
          {...props}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseMenu.GroupLabel>) {
  return (
    <BaseMenu.GroupLabel
      className={cn("px-2.5 py-1.5 font-mono-num text-[10px] text-fg-muted select-none", className)}
      {...props}
    />
  );
}

export interface DropdownMenuItemProps
  extends React.ComponentPropsWithRef<typeof BaseMenu.Item>,
    VariantProps<typeof dropdownMenuItemVariants> {}

export function DropdownMenuItem({
  className,
  destructive = false,
  ...props
}: DropdownMenuItemProps) {
  return (
    <BaseMenu.Item
      className={cn(dropdownMenuItemVariants({ destructive }), className)}
      {...props}
    />
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof BaseMenu.CheckboxItem>) {
  return (
    <BaseMenu.CheckboxItem
      className={cn(
        "relative flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      <span className="w-4 h-4 rounded-[5px] border border-line-strong flex items-center justify-center">
        <BaseMenu.CheckboxItemIndicator>
          <Check className="w-3 h-3 text-accent" />
        </BaseMenu.CheckboxItemIndicator>
      </span>
    </BaseMenu.CheckboxItem>
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseMenu.Separator>) {
  return <BaseMenu.Separator className={cn("my-1 h-px bg-line", className)} {...props} />;
}

export function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentPropsWithRef<"kbd">) {
  return (
    <kbd
      className={cn("ml-auto font-mono-num text-[10px] text-fg-muted tracking-wide", className)}
      {...props}
    />
  );
}
