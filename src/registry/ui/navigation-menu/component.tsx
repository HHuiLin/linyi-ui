"use client";

import * as React from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type ClassNameProp = { className?: string };

export interface NavigationMenuProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseNavigationMenu.Root>, "className">,
    ClassNameProp {}

/** 根节点，渲染为 `<nav>`。`value` / `defaultValue` / `onValueChange` 控制当前展开的项 */
export function NavigationMenu({ className, ...props }: NavigationMenuProps) {
  return (
    <BaseNavigationMenu.Root
      data-slot="navigation-menu"
      className={cn("relative z-[var(--z-popover)] min-w-0 text-fg", className)}
      {...props}
    />
  );
}

export function NavigationMenuList({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof BaseNavigationMenu.List>, "className"> & ClassNameProp) {
  return (
    <BaseNavigationMenu.List
      data-slot="navigation-menu-list"
      className={cn("relative flex list-none items-center gap-0.5 p-0", className)}
      {...props}
    />
  );
}

export const NavigationMenuItem = BaseNavigationMenu.Item;

export const navigationMenuTriggerVariants = cva(
  [
    "inline-flex h-control-sm select-none items-center gap-1 rounded-[8px] px-2.5 text-xs font-medium text-fg-secondary no-underline outline-none",
    "transition-colors hover:bg-well hover:text-fg data-[popup-open]:bg-well data-[popup-open]:text-fg",
    "focus-visible:ring-2 focus-visible:ring-accent cursor-pointer",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-control-sm px-2.5 text-xs",
        md: "h-control-md px-3 text-[13px]",
      },
    },
    defaultVariants: { size: "sm" },
  }
);

export interface NavigationMenuTriggerProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseNavigationMenu.Trigger>, "className">,
    VariantProps<typeof navigationMenuTriggerVariants>,
    ClassNameProp {}

export function NavigationMenuTrigger({
  className,
  size,
  children,
  ...props
}: NavigationMenuTriggerProps) {
  return (
    <BaseNavigationMenu.Trigger
      data-slot="navigation-menu-trigger"
      data-size={size ?? "sm"}
      className={cn("ui-focus-ring", navigationMenuTriggerVariants({ size }), className)}
      {...props}
    >
      {children}
      <BaseNavigationMenu.Icon className="text-fg-muted transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none data-[popup-open]:rotate-180">
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </BaseNavigationMenu.Icon>
    </BaseNavigationMenu.Trigger>
  );
}

/** 展开内容。切换相邻项时按进入方向平移淡入 */
export function NavigationMenuContent({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof BaseNavigationMenu.Content>, "className"> & ClassNameProp) {
  return (
    <BaseNavigationMenu.Content
      data-slot="navigation-menu-content"
      className={cn(
        "h-full w-[calc(100vw-2rem)] p-2 sm:w-max",
        "transition-[opacity,translate] duration-[var(--nav-duration)] ease-[var(--nav-easing)] motion-reduce:transition-none",
        "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
        "data-[starting-style]:data-[activation-direction=left]:-translate-x-1/4",
        "data-[starting-style]:data-[activation-direction=right]:translate-x-1/4",
        "data-[ending-style]:data-[activation-direction=left]:translate-x-1/4",
        "data-[ending-style]:data-[activation-direction=right]:-translate-x-1/4",
        className
      )}
      {...props}
    />
  );
}

export const navigationMenuLinkVariants = cva(
  "block rounded-[10px] text-left no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent",
  {
    variants: {
      variant: {
        card: "p-2.5 hover:bg-well data-[active]:bg-well",
        plain:
          "inline-flex h-control-sm items-center px-2.5 text-xs font-medium text-fg-secondary hover:bg-well hover:text-fg data-[active]:text-fg",
      },
    },
    defaultVariants: { variant: "card" },
  }
);

export interface NavigationMenuLinkProps
  extends Omit<React.ComponentPropsWithRef<typeof BaseNavigationMenu.Link>, "className">,
    VariantProps<typeof navigationMenuLinkVariants>,
    ClassNameProp {
  /** 卡片标题，与 `description` 一起使用时按卡片排版 */
  title?: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

/** 链接。用 `render` 换成框架路由组件，例如 `render={<NextLink href="/docs" />}` */
export function NavigationMenuLink({
  className,
  variant,
  title,
  description,
  icon,
  children,
  ...props
}: NavigationMenuLinkProps) {
  const hasCard = title !== undefined;
  return (
    <BaseNavigationMenu.Link
      data-slot="navigation-menu-link"
      data-variant={variant ?? "card"}
      className={cn("ui-focus-ring", navigationMenuLinkVariants({ variant }), className)}
      {...props}
    >
      {hasCard ? (
        <span className="flex items-start gap-2.5">
          {icon && (
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface text-fg-secondary"
            >
              {icon}
            </span>
          )}
          <span className="min-w-0 space-y-0.5">
            <span className="block text-xs font-medium text-fg">{title}</span>
            {description && (
              <span className="block text-[11px] leading-relaxed text-fg-muted">{description}</span>
            )}
          </span>
        </span>
      ) : (
        children
      )}
    </BaseNavigationMenu.Link>
  );
}

export interface NavigationMenuViewportProps extends ClassNameProp {
  sideOffset?: number;
  align?: React.ComponentProps<typeof BaseNavigationMenu.Positioner>["align"];
  /** 尺寸与内容切换时长，单位秒 */
  duration?: number;
}

/**
 * 共享浮层：所有项的内容都渲染进同一个面板，
 * 切换时面板宽高做一次过渡，位置跟随当前触发器。
 */
export function NavigationMenuViewport({
  className,
  sideOffset = 8,
  align = "start",
  duration = 0.3,
}: NavigationMenuViewportProps) {
  return (
    <BaseNavigationMenu.Portal>
      <BaseNavigationMenu.Positioner
        sideOffset={sideOffset}
        align={align}
        collisionPadding={{ top: 8, bottom: 8, left: 16, right: 16 }}
        collisionAvoidance={{ side: "none" }}
        className={cn(
          "z-[var(--z-popover)] h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)]",
          "transition-[translate] duration-[var(--nav-duration)] ease-[var(--nav-easing)] data-[instant]:transition-none motion-reduce:transition-none",
          // 触发器与面板之间的透明桥，指针移动途中不会误关
          "before:absolute before:inset-x-0 before:-top-2.5 before:h-2.5 before:content-['']"
        )}
        style={
          {
            "--nav-duration": `${duration}s`,
            "--nav-easing": "cubic-bezier(0.16, 1, 0.3, 1)",
          } as React.CSSProperties
        }
      >
        <BaseNavigationMenu.Popup
          className={cn(
            "relative h-[var(--popup-height)] w-[var(--popup-width)] origin-[var(--transform-origin)] overflow-hidden",
            "rounded-[14px] border border-line-strong bg-surface/96 text-fg shadow-popover outline-none backdrop-blur-md",
            "transition-[opacity,scale,width,height] duration-[var(--nav-duration)] ease-[var(--nav-easing)] motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:duration-150",
            className
          )}
        >
          <BaseNavigationMenu.Viewport className="relative h-full w-full overflow-hidden" />
        </BaseNavigationMenu.Popup>
      </BaseNavigationMenu.Positioner>
    </BaseNavigationMenu.Portal>
  );
}
