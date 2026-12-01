"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { ButtonGroupContext, type ButtonProps } from "@/registry/ui/button/component";
import { Separator } from "@/registry/ui/separator/component";

type ButtonGroupOrientation = "horizontal" | "vertical";

const ButtonGroupLayoutContext = React.createContext<{
  orientation: ButtonGroupOrientation;
}>({ orientation: "horizontal" });

export const buttonGroupVariants = cva(
  "ui-button-group inline-flex w-fit max-w-full items-stretch [&>.ui-btn]:focus-visible:ring-0",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
);

export interface ButtonGroupProps
  extends React.ComponentPropsWithRef<"div">,
    VariantProps<typeof buttonGroupVariants> {
  /** 组内按钮没单独写尺寸时，用这一档 */
  size?: NonNullable<ButtonProps["size"]>;
  /** 这一组的名字，读屏时朗读。也可以直接写 aria-label */
  label?: string;
}

export function ButtonGroup({
  className,
  orientation = "horizontal",
  size = "md",
  label,
  children,
  ...props
}: ButtonGroupProps) {
  const resolvedOrientation = orientation ?? "horizontal";
  const resolvedSize = size ?? "md";
  const group = React.useMemo(() => ({ size: resolvedSize }), [resolvedSize]);
  const layout = React.useMemo(
    () => ({ orientation: resolvedOrientation }),
    [resolvedOrientation]
  );

  return (
    <ButtonGroupContext.Provider value={group}>
      <ButtonGroupLayoutContext.Provider value={layout}>
        <div
          role="group"
          data-slot="button-group"
          data-orientation={resolvedOrientation}
          data-size={resolvedSize}
          aria-label={label}
          className={cn(
            buttonGroupVariants({ orientation: resolvedOrientation }),
            className
          )}
          {...props}
        >
          {children}
        </div>
      </ButtonGroupLayoutContext.Provider>
    </ButtonGroupContext.Provider>
  );
}

export type ButtonGroupTextProps = useRender.ComponentProps<"div">;

export function ButtonGroupText({ className, render, ref, ...props }: ButtonGroupTextProps) {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center px-3 text-xs text-fg-secondary select-none [&_svg]:pointer-events-none",
          className
        ),
      },
      props
    ),
    state: {
      slot: "button-group-text",
    },
  });
}

export type ButtonGroupSeparatorProps = React.ComponentPropsWithRef<typeof Separator>;

export function ButtonGroupSeparator({
  className,
  orientation,
  ...props
}: ButtonGroupSeparatorProps) {
  const layout = React.useContext(ButtonGroupLayoutContext);
  const resolved =
    orientation ?? (layout.orientation === "vertical" ? "horizontal" : "vertical");

  return (
    <Separator
      data-slot="button-group-separator"
      orientation={resolved}
      className={cn("relative self-stretch", className)}
      {...props}
    />
  );
}
