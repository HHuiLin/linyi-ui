"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";
import { SlidingHighlightBar, useSlidingHighlight } from "@/components/ui/menu-highlight";

export const contextMenuItemVariants = cva(
  "ui-disabled relative z-10 flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs cursor-pointer select-none outline-none transition-colors",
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
  ref,
  ...props
}: ContextMenuContentProps) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  const { containerRef, highlightRef } = useSlidingHighlight<HTMLDivElement>();
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner
        data-slot="context-menu-positioner"
        className="z-[var(--z-popover)] outline-none"
      >
        <BaseContextMenu.Popup
          ref={mergeNodeRef(popupRef, ref)}
          data-slot="context-menu-content"
          onPointerDownCapture={blockEndingPointer}
          className={cn(
            "ui-overlay-grow min-w-[200px] rounded-[14px] p-1.5 bg-surface/96 backdrop-blur-md text-fg border border-line-strong shadow-popover outline-none",
            className
          )}
          {...props}
        >
          <div ref={containerRef} className="ui-menu-list relative">
            <SlidingHighlightBar highlightRef={highlightRef} />
            {children}
          </div>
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
      data-slot="context-menu-label"
      className={cn(
        "relative z-10 px-2.5 py-1.5 font-mono-num text-[10px] text-fg-muted select-none",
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
      data-slot="context-menu-item"
      data-variant={destructive ? "destructive" : "default"}
      data-destructive={destructive ? "true" : undefined}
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
      data-slot="context-menu-checkbox-item"
      className={cn(
        "ui-disabled relative z-10 flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well",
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
      data-slot="context-menu-radio-item"
      className={cn(
        "ui-disabled relative z-10 flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well",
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
      data-slot="context-menu-sub-trigger"
      className={cn(
        "ui-disabled relative z-10 flex items-center justify-between gap-2.5 min-h-control-sm px-2.5 py-1.5 rounded-[8px] text-xs text-fg cursor-pointer select-none outline-none transition-colors data-[highlighted]:bg-well data-[popup-open]:bg-well",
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
  ref,
  ...props
}: Omit<
  React.ComponentPropsWithRef<typeof BaseContextMenu.Popup>,
  "className"
> & {
  className?: string;
  sideOffset?: number;
}) {
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  const { containerRef, highlightRef } = useSlidingHighlight<HTMLDivElement>();
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner
        data-slot="context-menu-sub-positioner"
        sideOffset={sideOffset}
        className="z-[var(--z-popover)] outline-none"
      >
        <BaseContextMenu.Popup
          ref={mergeNodeRef(popupRef, ref)}
          data-slot="context-menu-sub-content"
          onPointerDownCapture={blockEndingPointer}
          className={cn(
            "ui-overlay-grow min-w-[176px] rounded-[14px] p-1.5 bg-surface/96 backdrop-blur-md text-fg border border-line-strong shadow-popover outline-none",
            className
          )}
          {...props}
        >
          <div ref={containerRef} className="ui-menu-list relative">
            <SlidingHighlightBar highlightRef={highlightRef} />
            {children}
          </div>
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
      data-slot="context-menu-separator"
      className={cn("relative z-10 my-1 h-px bg-line", className)}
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
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto font-mono-num text-[10px] text-fg-muted tracking-wide",
        className
      )}
      {...props}
    />
  );
}
