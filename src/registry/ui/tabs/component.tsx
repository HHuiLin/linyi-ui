"use client";

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

interface TabsListContextValue {
  variant: "pill" | "segmented" | "line";
  /** 同一组标签共用一条指示，切换时滑到新标签 */
  indicatorId: string;
}

const TabsListContext = React.createContext<TabsListContextValue>({
  variant: "pill",
  indicatorId: "",
});

export const tabsListVariants = cva(
  "relative inline-flex items-center select-none group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch",
  {
    variants: {
      variant: {
        pill: "rounded-pill group-data-[orientation=vertical]/tabs:rounded-control bg-well border border-line p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]",
        segmented:
          "rounded-control bg-well border border-line p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]",
        line: "border-b border-line group-data-[orientation=vertical]/tabs:border-b-0 group-data-[orientation=vertical]/tabs:border-r gap-1 bg-transparent p-0",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "pill",
      fullWidth: false,
    },
  }
);

export const tabsTriggerVariants = cva(
  "ui-focus-ring ui-disabled relative inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap cursor-pointer select-none transition-colors text-fg-secondary hover:text-fg data-[active]:text-fg group-data-[orientation=vertical]/tabs:justify-start",
  {
    variants: {
      variant: {
        pill: "rounded-pill group-data-[orientation=vertical]/tabs:rounded-[8px]",
        segmented: "rounded-[7px]",
        line: "rounded-t-[6px] pb-2.5 group-data-[orientation=vertical]/tabs:rounded-l-[6px] group-data-[orientation=vertical]/tabs:rounded-tr-none group-data-[orientation=vertical]/tabs:pb-0 group-data-[orientation=vertical]/tabs:pr-3",
      },
      size: {
        sm: "h-7 px-3 text-[11px]",
        md: "h-8 px-3.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "pill",
      size: "md",
    },
  }
);

export type TabsProps = React.ComponentPropsWithRef<typeof BaseTabs.Root>;

export function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsProps) {
  return (
    <BaseTabs.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs w-full data-[orientation=vertical]:flex data-[orientation=vertical]:items-start data-[orientation=vertical]:gap-4",
        className
      )}
      {...props}
    />
  );
}

export interface TabsListProps
  extends React.ComponentPropsWithRef<typeof BaseTabs.List>,
    VariantProps<typeof tabsListVariants> {}

export function TabsList({
  className,
  variant = "pill",
  fullWidth = false,
  children,
  ...props
}: TabsListProps) {
  const resolvedVariant = variant ?? "pill";
  const indicatorId = React.useId();

  return (
    <TabsListContext.Provider value={{ variant: resolvedVariant, indicatorId }}>
      <BaseTabs.List
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        className={cn(tabsListVariants({ variant: resolvedVariant, fullWidth }), className)}
        {...props}
        render={<motion.div layoutRoot />}
      >
        {children}
      </BaseTabs.List>
    </TabsListContext.Provider>
  );
}

function tabIndicatorClass(variant: TabsListContextValue["variant"]) {
  if (variant === "line") {
    return "pointer-events-none absolute inset-x-0 -bottom-px z-0 h-0.5 rounded-full bg-accent group-data-[orientation=vertical]/tabs:inset-x-auto group-data-[orientation=vertical]/tabs:inset-y-0 group-data-[orientation=vertical]/tabs:-right-px group-data-[orientation=vertical]/tabs:bottom-0 group-data-[orientation=vertical]/tabs:h-auto group-data-[orientation=vertical]/tabs:w-0.5";
  }
  return cn(
    "pointer-events-none absolute inset-0 z-0 border border-line bg-surface shadow-[var(--tab-pill-shadow)]",
    variant === "pill"
      ? "rounded-pill group-data-[orientation=vertical]/tabs:rounded-[8px]"
      : "rounded-[7px]"
  );
}

export interface TabsTriggerProps
  extends React.ComponentPropsWithRef<typeof BaseTabs.Tab>,
    Omit<VariantProps<typeof tabsTriggerVariants>, "variant"> {}

export function TabsTrigger({ className, size = "md", ...props }: TabsTriggerProps) {
  const { variant, indicatorId } = React.useContext(TabsListContext);
  const ownIndicatorId = React.useId();
  const reduce = useReducedMotion() ?? false;
  const layoutId = indicatorId || ownIndicatorId;
  const resolvedSize = size ?? "md";

  return (
    <BaseTabs.Tab
      data-slot="tabs-trigger"
      data-variant={variant}
      data-size={resolvedSize}
      className={cn(tabsTriggerVariants({ variant, size: resolvedSize }), "flex-1", className)}
      render={(elementProps, state) => {
        const { children, ...rest } = elementProps;
        return (
          <button type="button" {...rest}>
            {state.active ? (
              <motion.span
                data-slot="tab-indicator"
                layoutId={layoutId}
                initial={false}
                transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
                className={tabIndicatorClass(variant)}
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
              {children}
            </span>
          </button>
        );
      }}
      {...props}
    />
  );
}

export type TabsContentProps = React.ComponentPropsWithRef<typeof BaseTabs.Panel>;

export function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <BaseTabs.Panel
      data-slot="tabs-content"
      className={cn(
        "ui-focus-ring mt-3 rounded-well group-data-[orientation=vertical]/tabs:mt-0 group-data-[orientation=vertical]/tabs:flex-1",
        className
      )}
      {...props}
    />
  );
}
