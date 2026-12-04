"use client";

import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type AccordionVariant = "surface" | "line" | "separated";

const AccordionVariantContext =
  React.createContext<AccordionVariant>("surface");

export const accordionVariants = cva("w-full", {
  variants: {
    variant: {
      surface:
        "rounded-well border border-line bg-surface divide-y divide-line overflow-hidden",
      line: "divide-y divide-line border-y border-line",
      separated: "flex flex-col gap-2",
    },
  },
  defaultVariants: {
    variant: "surface",
  },
});

export const accordionItemVariants = cva("w-full", {
  variants: {
    variant: {
      surface: "",
      line: "",
      separated:
        "rounded-well border border-line bg-surface overflow-hidden transition-colors data-[open]:border-line-strong",
    },
  },
  defaultVariants: {
    variant: "surface",
  },
});

export interface AccordionProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BaseAccordion.Root>,
      "className"
    >,
    VariantProps<typeof accordionVariants> {
  className?: string;
}

export function Accordion({
  className,
  variant = "surface",
  ...props
}: AccordionProps) {
  const resolvedVariant = variant ?? "surface";
  return (
    <AccordionVariantContext.Provider value={resolvedVariant}>
      <BaseAccordion.Root
        data-slot="accordion"
        data-variant={resolvedVariant}
        className={cn(accordionVariants({ variant: resolvedVariant }), className)}
        {...props}
      />
    </AccordionVariantContext.Provider>
  );
}

export interface AccordionItemProps
  extends Omit<
    React.ComponentPropsWithRef<typeof BaseAccordion.Item>,
    "className"
  > {
  className?: string;
}

export function AccordionItem({ className, ...props }: AccordionItemProps) {
  const variant = React.useContext(AccordionVariantContext);
  return (
    <BaseAccordion.Item
      data-slot="accordion-item"
      className={cn(accordionItemVariants({ variant }), className)}
      {...props}
    />
  );
}

export interface AccordionTriggerProps
  extends Omit<
    React.ComponentPropsWithRef<typeof BaseAccordion.Trigger>,
    "className"
  > {
  className?: string;
  headerClassName?: string;
}

export function AccordionTrigger({
  className,
  headerClassName,
  children,
  ...props
}: AccordionTriggerProps) {
  const variant = React.useContext(AccordionVariantContext);
  return (
    <BaseAccordion.Header data-slot="accordion-header" className={cn("flex", headerClassName)}>
      <BaseAccordion.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "ui-disabled group flex flex-1 items-center justify-between gap-3 py-3 text-left text-xs font-medium text-fg cursor-pointer select-none outline-none transition-colors",
          variant === "line" ? "px-1" : "px-4",
          "hover:text-fg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/35",
          className
        )}
        {...props}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <ChevronDown
          className="size-3.5 shrink-0 text-fg-muted transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none group-data-[panel-open]:rotate-180 group-data-[panel-open]:text-fg"
          aria-hidden="true"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export interface AccordionContentProps
  extends Omit<
    React.ComponentPropsWithRef<typeof BaseAccordion.Panel>,
    "className"
  > {
  className?: string;
  innerClassName?: string;
}

export function AccordionContent({
  className,
  innerClassName,
  children,
  ...props
}: AccordionContentProps) {
  const variant = React.useContext(AccordionVariantContext);
  return (
    <BaseAccordion.Panel
      data-slot="accordion-content"
      className={cn(
        "h-[var(--accordion-panel-height)] overflow-hidden text-xs leading-relaxed text-fg-secondary",
        "transition-[height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        "data-[starting-style]:h-0 data-[starting-style]:opacity-0",
        "data-[ending-style]:h-0 data-[ending-style]:opacity-0",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "pb-3.5 pt-0.5",
          variant === "line" ? "px-1" : "px-4",
          innerClassName
        )}
      >
        {children}
      </div>
    </BaseAccordion.Panel>
  );
}
