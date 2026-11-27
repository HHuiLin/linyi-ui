"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const switchRootVariants = cva(
  "group relative inline-flex items-center flex-shrink-0 rounded-pill border border-line-strong bg-well shadow-[inset_0_1px_2px_rgba(0,0,0,0.10)] cursor-pointer transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas data-[checked]:bg-accent data-[checked]:border-accent data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed",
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
  "block rounded-pill bg-white shadow-[0_2px_6px_rgba(0,0,0,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.98)] transition-[transform,width] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
  {
    variants: {
      size: {
        sm: "w-4 h-3.5 group-[:active:not([data-disabled])]:w-5 data-[checked]:translate-x-[14px] group-[:active:not([data-disabled])]:data-[checked]:translate-x-[10px]",
        md: "w-6 h-5 group-[:active:not([data-disabled])]:w-7 data-[checked]:translate-x-[16px] group-[:active:not([data-disabled])]:data-[checked]:translate-x-[12px]",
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

export function Switch({ className, size = "md", ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root className={cn(switchRootVariants({ size }), className)} {...props}>
      <BaseSwitch.Thumb className={switchThumbVariants({ size })} />
    </BaseSwitch.Root>
  );
}
