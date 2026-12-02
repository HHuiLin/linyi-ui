"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { blockEndingPointer, mergeNodeRef, useInertWhileEnding } from "@/components/ui/inert-while-ending";

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export const dialogContentVariants = cva(
  "relative w-full rounded-panel bg-surface text-fg border border-line-strong shadow-dialog p-5 outline-none transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:translate-y-2 data-[ending-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:translate-y-1",
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface DialogContentProps
  extends React.ComponentPropsWithRef<typeof BaseDialog.Popup>,
    VariantProps<typeof dialogContentVariants> {
  showClose?: boolean;
}

export function DialogContent({
  className,
  size = "md",
  children,
  showClose = true,
  ref,
  ...props
}: DialogContentProps) {
  const backdropRef = useInertWhileEnding<HTMLDivElement>();
  const popupRef = useInertWhileEnding<HTMLDivElement>();
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        ref={backdropRef}
        onPointerDownCapture={blockEndingPointer}
        className="fixed inset-0 z-[var(--z-modal)] bg-[var(--scrim-backdrop)] backdrop-blur-[4px] transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      <BaseDialog.Viewport className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4">
        <BaseDialog.Popup
          ref={mergeNodeRef(popupRef, ref)}
          onPointerDownCapture={blockEndingPointer}
          className={cn(dialogContentVariants({ size }), className)}
          {...props}
        >
          {children}
          {showClose && (
            <BaseDialog.Close
              aria-label="关闭对话框"
              className="absolute top-3.5 right-3.5 inline-flex items-center justify-center w-8 h-8 rounded-pill text-fg-secondary hover:text-fg hover:bg-well transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-4 h-4" />
            </BaseDialog.Close>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  return <div className={cn("space-y-1.5 pr-8", className)} {...props} />;
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn("text-sm font-semibold tracking-tight text-fg", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn("text-xs leading-relaxed text-fg-secondary", className)}
      {...props}
    />
  );
}

export function DialogFooter({ className, ...props }: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn("mt-5 flex items-center justify-end gap-2 pt-3 border-t border-line", className)}
      {...props}
    />
  );
}
