"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export const contextMenuItemVariants = cva(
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

export const ContextMenu = BaseContextMenu.Root;
export const ContextMenuTrigger = BaseContextMenu.Trigger;
export const ContextMenuGroup = BaseContextMenu.Group;
export const ContextMenuSub = BaseContextMenu.SubmenuRoot;
export const ContextMenuRadioGroup = BaseContextMenu.RadioGroup;

export interface ContextMenuContentProps
  extends Omit<
    React.ComponentPropsWithRef<typeof BaseContextMenu.Popup>,
    "className"
  > {
  className?: string;
}

export function ContextMenuContent({
  className,
  children,
  ...props
}: ContextMenuContentProps) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className="z-[var(--z-popover)] outline-none">
        <BaseContextMenu.Popup
          className={cn(
            "min-w-[200px] rounded-[14px] p-1.5 bg-surface/96 backdrop-blur-md text-fg border border-line-strong shadow-popover outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
            className
          )}
          {...props}
        >
          {children}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

export function ContextMenuLabel({
  className,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.GroupLabel>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BaseContextMenu.GroupLabel
      className={cn(
        "px-2.5 py-1.5 font-mono-num text-[10px] text-fg-muted select-none",
        className
      )}
      {...props}
    />
  );
}

export interface ContextMenuItemProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BaseContextMenu.Item>,
      "className"
    >,
    VariantProps<typeof contextMenuItemVariants> {
  className?: string;
}

export function ContextMenuItem({
  className,
  destructive = false,
  ...props
}: ContextMenuItemProps) {
  return (
    <BaseContextMenu.Item
      className={cn(contextMenuItemVariants({ destructive }), className)}
      {...props}
    />
  );
}

export function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.CheckboxItem>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BaseContextMenu.CheckboxItem
      className={cn(
        "relative flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-line-strong">
        <BaseContextMenu.CheckboxItemIndicator>
          <Check className="size-3 text-accent" aria-hidden="true" />
        </BaseContextMenu.CheckboxItemIndicator>
      </span>
    </BaseContextMenu.CheckboxItem>
  );
}

export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.RadioItem>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BaseContextMenu.RadioItem
      className={cn(
        "relative flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-pill border border-line-strong">
        <BaseContextMenu.RadioItemIndicator className="size-2 rounded-pill bg-accent" />
      </span>
    </BaseContextMenu.RadioItem>
  );
}

export function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.SubmenuTrigger>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BaseContextMenu.SubmenuTrigger
      className={cn(
        "relative flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well data-[popup-open]:bg-well data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <ChevronRight className="size-3.5 shrink-0 text-fg-muted" aria-hidden="true" />
    </BaseContextMenu.SubmenuTrigger>
  );
}

export function ContextMenuSubContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.Popup>,
  "className"
> & {
  className?: string;
  sideOffset?: number;
}) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner
        sideOffset={sideOffset}
        className="z-[var(--z-popover)] outline-none"
      >
        <BaseContextMenu.Popup
          className={cn(
            "min-w-[176px] rounded-[14px] p-1.5 bg-surface/96 backdrop-blur-md text-fg border border-line-strong shadow-popover outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
            className
          )}
          {...props}
        >
          {children}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.Separator>,
  "className"
> & {
  className?: string;
}) {
  return (
    <BaseContextMenu.Separator
      className={cn("my-1 h-px bg-line", className)}
      {...props}
    />
  );
}

export function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentPropsWithRef<"kbd">) {
  return (
    <kbd
      className={cn(
        "ml-auto font-mono-num text-[10px] text-fg-muted tracking-wide",
        className
      )}
      {...props}
    />
  );
}
