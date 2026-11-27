"use client";

import { ButtonDemo } from "@/registry/ui/button/demo";
import type { ButtonProps } from "@/registry/ui/button/component";
import { InputDemo } from "@/registry/ui/input/demo";
import type { InputProps } from "@/registry/ui/input/component";
import { BadgeDemo } from "@/registry/ui/badge/demo";
import type { BadgeProps } from "@/registry/ui/badge/component";
import { SwitchDemo } from "@/registry/ui/switch/demo";
import type { SwitchProps } from "@/registry/ui/switch/component";
import { TabsDemo } from "@/registry/ui/tabs/demo";
import type { TabsListProps } from "@/registry/ui/tabs/component";
import { SliderDemo } from "@/registry/ui/slider/demo";
import { DialogDemo } from "@/registry/ui/dialog/demo";
import { DropdownMenuDemo } from "@/registry/ui/dropdown-menu/demo";
import { SelectDemo } from "@/registry/ui/select/demo";
import { TooltipDemo } from "@/registry/ui/tooltip/demo";

export function UiPreview({
  slug,
  values = {},
  compact = false,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
}) {
  switch (slug) {
    case "button":
      return (
        <ButtonDemo
          variant={(values.variant as ButtonProps["variant"]) ?? "surface"}
          size={(values.size as ButtonProps["size"]) ?? "md"}
          radius={(values.radius as ButtonProps["radius"]) ?? "rect"}
          loading={Boolean(values.loading)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "input":
      return (
        <InputDemo
          variant={(values.variant as InputProps["variant"]) ?? "surface"}
          size={(values.size as InputProps["size"]) ?? "md"}
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "badge":
      return (
        <BadgeDemo
          variant={(values.variant as BadgeProps["variant"]) ?? "success"}
          size={(values.size as BadgeProps["size"]) ?? "md"}
          dot={values.dot !== false}
          pulse={values.pulse !== false}
          compact={compact}
        />
      );
    case "switch":
      return (
        <SwitchDemo
          size={(values.size as SwitchProps["size"]) ?? "md"}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "tabs":
      return (
        <TabsDemo
          variant={(values.variant as TabsListProps["variant"]) ?? "pill"}
          size={(values.size as "sm" | "md") ?? "md"}
          compact={compact}
        />
      );
    case "slider":
      return (
        <SliderDemo
          range={Boolean(values.range)}
          showTicks={values.showTicks !== false}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "dialog":
      return <DialogDemo showClose={values.showClose !== false} compact={compact} />;
    case "dropdown-menu":
      return (
        <DropdownMenuDemo
          align={(values.align as "start" | "center" | "end") ?? "start"}
          compact={compact}
        />
      );
    case "select":
      return (
        <SelectDemo
          size={(values.size as "sm" | "md" | "lg") ?? "md"}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "tooltip":
      return (
        <TooltipDemo
          side={(values.side as "top" | "bottom" | "left" | "right") ?? "top"}
          compact={compact}
        />
      );
    default:
      return null;
  }
}
