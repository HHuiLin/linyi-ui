"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SWITCH, SPRING_SWITCH_PRESS } from "@/lib/motion";

const TRAVEL = { sm: 14, md: 16 } as const;

export const switchRootVariants = cva(
  "group relative inline-flex items-center flex-shrink-0 rounded-pill border border-line-strong bg-well shadow-[inset_0_1px_2px_rgba(0,0,0,0.10)] cursor-pointer transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas data-[checked]:bg-accent data-[checked]:border-accent data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed",
  {
    variants: {
      size: {
        sm: "w-9 h-5 p-[2px]",
        md: "w-[46px] h-[26px] p-[2px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const switchThumbVariants = cva(
  "pointer-events-none block origin-center rounded-pill bg-white shadow-[0_2px_6px_rgba(0,0,0,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.98)]",
  {
    variants: {
      size: {
        sm: "w-4 h-3.5",
        md: "w-6 h-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SwitchProps
  extends React.ComponentPropsWithRef<typeof BaseSwitch.Root>,
    VariantProps<typeof switchRootVariants> {}

export function Switch({
  className,
  size = "md",
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  ref,
  ...props
}: SwitchProps) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(Boolean(defaultChecked));
  const on = Boolean(checked ?? inner);
  const travel = TRAVEL[size ?? "md"];
  const glide = reduce ? { duration: 0 } : SPRING_SWITCH;
  const press = reduce ? { duration: 0 } : SPRING_SWITCH_PRESS;
  const x = useSpring(on ? travel : 0, glide);
  const stretch = useSpring(1, press);

  React.useEffect(() => {
    x.set(on ? travel : 0);
  }, [on, travel, x]);

  return (
    <BaseSwitch.Root
      {...props}
      ref={ref}
      data-slot="switch"
      data-size={size ?? "md"}
      className={cn("ui-focus-ring ui-disabled", switchRootVariants({ size }), className)}
      disabled={disabled}
      {...(checked === undefined ? { defaultChecked } : { checked })}
      onCheckedChange={(next, event) => {
        if (checked === undefined) setInner(next);
        onCheckedChange?.(next, event);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!disabled && !event.defaultPrevented) stretch.set(1.14);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        stretch.set(1);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        stretch.set(1);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        stretch.set(1);
      }}
    >
      <BaseSwitch.Thumb
        data-slot="switch-thumb"
        className={switchThumbVariants({ size })}
        render={<motion.span style={{ x, scaleX: stretch }} />}
      />
    </BaseSwitch.Root>
  );
}
