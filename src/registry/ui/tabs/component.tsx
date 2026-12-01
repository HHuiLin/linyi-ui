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

export const tabsListVariants = cva("relative inline-flex items-center select-none", {
  variants: {
    variant: {
      pill: "rounded-pill bg-well border border-line p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]",
      segmented:
        "rounded-control bg-well border border-line p-[3px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]",
      line: "border-b border-line gap-1 bg-transparent p-0",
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
});

export const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap cursor-pointer select-none transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 text-fg-secondary hover:text-fg data-[active]:text-fg data-[disabled]:opacity-40 data-[disabled]:pointer-events-none",
  {
    variants: {
      variant: {
        pill: "rounded-pill",
        segmented: "rounded-[7px]",
        line: "rounded-t-[6px] pb-2.5",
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

export function Tabs({ className, ...props }: TabsProps) {
  return <BaseTabs.Root className={cn("w-full", className)} {...props} />;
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
    return "pointer-events-none absolute inset-x-0 -bottom-px z-0 h-0.5 rounded-full bg-accent";
  }
  return cn(
    "pointer-events-none absolute inset-0 z-0 border border-line bg-surface shadow-[var(--tab-pill-shadow)]",
    variant === "pill" ? "rounded-pill" : "rounded-[7px]"
  );
}

export interface TabsTriggerProps
  extends React.ComponentPropsWithRef<typeof BaseTabs.Tab>,
    Omit<VariantProps<typeof tabsTriggerVariants>, "variant"> {}

export function TabsTrigger({ className, size = "md", ...props }: TabsTriggerProps) {
  const { variant, indicatorId } = React.useContext(TabsListContext);
  const ownIndicatorId = React.useId();
  const reduce = useReducedMotion();
  const layoutId = indicatorId || ownIndicatorId;

  return (
    <BaseTabs.Tab
      className={cn(tabsTriggerVariants({ variant, size }), "flex-1", className)}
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
      className={cn(
        "mt-3 outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-well",
        className
      )}
      {...props}
    />
  );
}
