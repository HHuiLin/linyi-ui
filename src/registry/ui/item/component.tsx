"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Separator } from "@/registry/ui/separator/component";

export function ItemGroup({
  className,
  ...props
}: React.ComponentPropsWithRef<"ul">) {
  return (
    <ul
      data-slot="item-group"
      className={cn("flex w-full list-none flex-col", className)}
      {...props}
    />
  );
}

export function ItemSeparator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof Separator>) {
  return (
    <li aria-hidden="true" className="list-none">
      <Separator
        data-slot="item-separator"
        orientation="horizontal"
        className={cn("w-full", className)}
        {...props}
      />
    </li>
  );
}

export const itemVariants = cva(
  [
    "ui-item group/item flex w-full min-w-0 flex-wrap items-center rounded-control border border-transparent text-sm text-fg outline-none",
    "transition-[background-color,border-color,box-shadow] duration-100 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/35",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-line",
        muted: "bg-well",
      },
      size: {
        default: "gap-3 p-3",
        sm: "gap-2.5 px-3 py-2",
        xs: "gap-2 px-2.5 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export type ItemProps = React.ComponentPropsWithRef<"li"> &
  VariantProps<typeof itemVariants> & {
    /** 把整行换成链接或按钮。链接包在列表项里，回车可以打开 */
    render?: useRender.ComponentProps<"div">["render"];
  };

export function Item({
  className,
  variant = "default",
  size = "default",
  render,
  ref,
  ...props
}: ItemProps) {
  const classes = cn(itemVariants({ variant, size }), className);
  const inner = useRender({
    enabled: render != null,
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: classes },
      props as React.ComponentPropsWithoutRef<"div">
    ),
    state: {
      slot: "item",
      variant,
      size,
    },
  });

  if (render != null) {
    return (
      <li ref={ref} data-slot="item" className="flex w-full min-w-0">
        {inner}
      </li>
    );
  }

  return (
    <li
      ref={ref}
      data-slot="item"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      className={classes}
      {...props}
    />
  );
}

export const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 rounded-control border border-line bg-well [&_svg]:size-4",
        image: "size-10 overflow-hidden rounded-control [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentPropsWithRef<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

export function ItemContent({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5 [&+[data-slot=item-content]]:flex-none",
        className
      )}
      {...props}
    />
  );
}

export function ItemTitle({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("flex w-fit min-w-0 items-center gap-2 text-sm font-medium leading-snug", className)}
      {...props}
    />
  );
}

export function ItemDescription({
  className,
  ...props
}: React.ComponentPropsWithRef<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-xs font-normal leading-normal text-fg-muted [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  );
}

export function ItemActions({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  );
}

export function ItemHeader({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

export function ItemFooter({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  );
}
