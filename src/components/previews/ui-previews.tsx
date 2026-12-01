"use client";

import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";
import type { ButtonProps } from "@/registry/ui/button/component";
import type { InputProps } from "@/registry/ui/input/component";
import type { BadgeProps } from "@/registry/ui/badge/component";
import type { SwitchProps } from "@/registry/ui/switch/component";
import type { TabsListProps } from "@/registry/ui/tabs/component";
import type { CheckboxProps } from "@/registry/ui/checkbox/component";
import type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@/registry/ui/radio-group/component";
import type { TextareaProps } from "@/registry/ui/textarea/component";
import type {
  FieldControlProps,
  FormProps,
} from "@/registry/ui/field/component";
import type { NumberFieldGroupProps } from "@/registry/ui/number-field/component";
import type { PopoverContentProps } from "@/registry/ui/popover/component";
import type {
  AlertDialogActionProps,
  AlertDialogContentProps,
} from "@/registry/ui/alert-dialog/component";
import type { HoverCardContentProps } from "@/registry/ui/hover-card/component";
import type { SheetContentProps } from "@/registry/ui/sheet/component";
import type { AccordionProps } from "@/registry/ui/accordion/component";
import type { ToggleGroupProps } from "@/registry/ui/toggle-group/component";
import type { ScrollAreaProps } from "@/registry/ui/scroll-area/component";
import type { CardProps } from "@/registry/ui/card/component";
import type { AvatarProps } from "@/registry/ui/avatar/component";
import type {
  ProgressIndicatorProps,
  ProgressTrackProps,
} from "@/registry/ui/progress/component";
import type { SeparatorProps } from "@/registry/ui/separator/component";
import type { EmptyStateProps } from "@/registry/ui/empty-state/component";
import type { ComboboxInputGroupProps } from "@/registry/ui/combobox/component";
import type { TagInputProps } from "@/registry/ui/tag-input/component";
import type { CalendarProps } from "@/registry/ui/calendar/component";
import type { DatePickerProps } from "@/registry/ui/date-picker/component";
import type { ToastPosition } from "@/registry/ui/toast/component";
import type { NavigationMenuTriggerProps } from "@/registry/ui/navigation-menu/component";
import type { TreeViewProps } from "@/registry/ui/tree-view/component";
import type { ResizableDirection } from "@/registry/ui/resizable-panels/component";
import type { PasswordInputProps } from "@/registry/ui/password-input/component";
import type { FormattedInputMode } from "@/registry/ui/formatted-input/component";
import type { RatingProps } from "@/registry/ui/rating/component";
import type { CopyFieldProps } from "@/registry/ui/copy-field/component";
import type { MentionInputProps } from "@/registry/ui/mention-input/component";
import type { ItemProps } from "@/registry/ui/item/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const ButtonDemo = dynamic(
  () => import("@/registry/ui/button/demo").then((m) => ({ default: m.ButtonDemo })),
  { loading: PreviewFallback }
);
const InputDemo = dynamic(
  () => import("@/registry/ui/input/demo").then((m) => ({ default: m.InputDemo })),
  { loading: PreviewFallback }
);
const BadgeDemo = dynamic(
  () => import("@/registry/ui/badge/demo").then((m) => ({ default: m.BadgeDemo })),
  { loading: PreviewFallback }
);
const SwitchDemo = dynamic(
  () => import("@/registry/ui/switch/demo").then((m) => ({ default: m.SwitchDemo })),
  { loading: PreviewFallback }
);
const TabsDemo = dynamic(
  () => import("@/registry/ui/tabs/demo").then((m) => ({ default: m.TabsDemo })),
  { loading: PreviewFallback }
);
const SliderDemo = dynamic(
  () => import("@/registry/ui/slider/demo").then((m) => ({ default: m.SliderDemo })),
  { loading: PreviewFallback }
);
const DialogDemo = dynamic(
  () => import("@/registry/ui/dialog/demo").then((m) => ({ default: m.DialogDemo })),
  { loading: PreviewFallback }
);
const DropdownMenuDemo = dynamic(
  () => import("@/registry/ui/dropdown-menu/demo").then((m) => ({ default: m.DropdownMenuDemo })),
  { loading: PreviewFallback }
);
const SelectDemo = dynamic(
  () => import("@/registry/ui/select/demo").then((m) => ({ default: m.SelectDemo })),
  { loading: PreviewFallback }
);
const TooltipDemo = dynamic(
  () => import("@/registry/ui/tooltip/demo").then((m) => ({ default: m.TooltipDemo })),
  { loading: PreviewFallback }
);
const CheckboxDemo = dynamic(
  () => import("@/registry/ui/checkbox/demo").then((m) => ({ default: m.CheckboxDemo })),
  { loading: PreviewFallback }
);
const RadioGroupDemo = dynamic(
  () => import("@/registry/ui/radio-group/demo").then((m) => ({ default: m.RadioGroupDemo })),
  { loading: PreviewFallback }
);
const TextareaDemo = dynamic(
  () => import("@/registry/ui/textarea/demo").then((m) => ({ default: m.TextareaDemo })),
  { loading: PreviewFallback }
);
const FieldDemo = dynamic(
  () => import("@/registry/ui/field/demo").then((m) => ({ default: m.FieldDemo })),
  { loading: PreviewFallback }
);
const NumberFieldDemo = dynamic(
  () => import("@/registry/ui/number-field/demo").then((m) => ({ default: m.NumberFieldDemo })),
  { loading: PreviewFallback }
);
const PopoverDemo = dynamic(
  () => import("@/registry/ui/popover/demo").then((m) => ({ default: m.PopoverDemo })),
  { loading: PreviewFallback }
);
const AlertDialogDemo = dynamic(
  () => import("@/registry/ui/alert-dialog/demo").then((m) => ({ default: m.AlertDialogDemo })),
  { loading: PreviewFallback }
);
const HoverCardDemo = dynamic(
  () => import("@/registry/ui/hover-card/demo").then((m) => ({ default: m.HoverCardDemo })),
  { loading: PreviewFallback }
);
const SheetDemo = dynamic(
  () => import("@/registry/ui/sheet/demo").then((m) => ({ default: m.SheetDemo })),
  { loading: PreviewFallback }
);
const ContextMenuDemo = dynamic(
  () => import("@/registry/ui/context-menu/demo").then((m) => ({ default: m.ContextMenuDemo })),
  { loading: PreviewFallback }
);
const AccordionDemo = dynamic(
  () => import("@/registry/ui/accordion/demo").then((m) => ({ default: m.AccordionDemo })),
  { loading: PreviewFallback }
);
const ToggleGroupDemo = dynamic(
  () => import("@/registry/ui/toggle-group/demo").then((m) => ({ default: m.ToggleGroupDemo })),
  { loading: PreviewFallback }
);
const ScrollAreaDemo = dynamic(
  () => import("@/registry/ui/scroll-area/demo").then((m) => ({ default: m.ScrollAreaDemo })),
  { loading: PreviewFallback }
);
const CardDemo = dynamic(
  () => import("@/registry/ui/card/demo").then((m) => ({ default: m.CardDemo })),
  { loading: PreviewFallback }
);
const AvatarDemo = dynamic(
  () => import("@/registry/ui/avatar/demo").then((m) => ({ default: m.AvatarDemo })),
  { loading: PreviewFallback }
);
const ProgressDemo = dynamic(
  () => import("@/registry/ui/progress/demo").then((m) => ({ default: m.ProgressDemo })),
  { loading: PreviewFallback }
);
const SeparatorDemo = dynamic(
  () => import("@/registry/ui/separator/demo").then((m) => ({ default: m.SeparatorDemo })),
  { loading: PreviewFallback }
);
const SkeletonDemo = dynamic(
  () => import("@/registry/ui/skeleton/demo").then((m) => ({ default: m.SkeletonDemo })),
  { loading: PreviewFallback }
);
const EmptyStateDemo = dynamic(
  () => import("@/registry/ui/empty-state/demo").then((m) => ({ default: m.EmptyStateDemo })),
  { loading: PreviewFallback }
);
const ComboboxDemo = dynamic(
  () => import("@/registry/ui/combobox/demo").then((m) => ({ default: m.ComboboxDemo })),
  { loading: PreviewFallback }
);
const TagInputDemo = dynamic(
  () => import("@/registry/ui/tag-input/demo").then((m) => ({ default: m.TagInputDemo })),
  { loading: PreviewFallback }
);
const CalendarDemo = dynamic(
  () => import("@/registry/ui/calendar/demo").then((m) => ({ default: m.CalendarDemo })),
  { loading: PreviewFallback }
);
const DatePickerDemo = dynamic(
  () => import("@/registry/ui/date-picker/demo").then((m) => ({ default: m.DatePickerDemo })),
  { loading: PreviewFallback }
);
const ToastDemo = dynamic(
  () => import("@/registry/ui/toast/demo").then((m) => ({ default: m.ToastDemo })),
  { loading: PreviewFallback }
);
const DrawerDemo = dynamic(
  () => import("@/registry/ui/drawer/demo").then((m) => ({ default: m.DrawerDemo })),
  { loading: PreviewFallback }
);
const NavigationMenuDemo = dynamic(
  () => import("@/registry/ui/navigation-menu/demo").then((m) => ({ default: m.NavigationMenuDemo })),
  { loading: PreviewFallback }
);
const TreeViewDemo = dynamic(
  () => import("@/registry/ui/tree-view/demo").then((m) => ({ default: m.TreeViewDemo })),
  { loading: PreviewFallback }
);
const ResizablePanelsDemo = dynamic(
  () => import("@/registry/ui/resizable-panels/demo").then((m) => ({ default: m.ResizablePanelsDemo })),
  { loading: PreviewFallback }
);
const PasswordInputDemo = dynamic(
  () => import("@/registry/ui/password-input/demo").then((m) => ({ default: m.PasswordInputDemo })),
  { loading: PreviewFallback }
);

const FormattedInputDemo = dynamic(
  () => import("@/registry/ui/formatted-input/demo").then((m) => ({ default: m.FormattedInputDemo })),
  { loading: PreviewFallback }
);

const RatingDemo = dynamic(
  () => import("@/registry/ui/rating/demo").then((m) => ({ default: m.RatingDemo })),
  { loading: PreviewFallback }
);

const CopyFieldDemo = dynamic(
  () => import("@/registry/ui/copy-field/demo").then((m) => ({ default: m.CopyFieldDemo })),
  { loading: PreviewFallback }
);

const ColorPickerDemo = dynamic(
  () => import("@/registry/ui/color-picker/demo").then((m) => ({ default: m.ColorPickerDemo })),
  { loading: PreviewFallback }
);

const MentionInputDemo = dynamic(
  () => import("@/registry/ui/mention-input/demo").then((m) => ({ default: m.MentionInputDemo })),
  { loading: PreviewFallback }
);
const ButtonGroupDemo = dynamic(
  () => import("@/registry/ui/button-group/demo").then((m) => ({ default: m.ButtonGroupDemo })),
  { loading: PreviewFallback }
);
const InputGroupDemo = dynamic(
  () => import("@/registry/ui/input-group/demo").then((m) => ({ default: m.InputGroupDemo })),
  { loading: PreviewFallback }
);
const ItemDemo = dynamic(
  () => import("@/registry/ui/item/demo").then((m) => ({ default: m.ItemDemo })),
  { loading: PreviewFallback }
);
const KbdDemo = dynamic(
  () => import("@/registry/ui/kbd/demo").then((m) => ({ default: m.KbdDemo })),
  { loading: PreviewFallback }
);
const SpinnerDemo = dynamic(
  () => import("@/registry/ui/spinner/demo").then((m) => ({ default: m.SpinnerDemo })),
  { loading: PreviewFallback }
);
const NativeSelectDemo = dynamic(
  () => import("@/registry/ui/native-select/demo").then((m) => ({ default: m.NativeSelectDemo })),
  { loading: PreviewFallback }
);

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
          success={Boolean(values.success)}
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
    case "checkbox":
      return (
        <CheckboxDemo
          variant={(values.variant as "default" | "card") ?? "default"}
          size={(values.size as CheckboxProps["size"]) ?? "md"}
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "radio-group":
      return (
        <RadioGroupDemo
          variant={(values.variant as "list" | "card") ?? "card"}
          size={(values.size as RadioGroupItemProps["size"]) ?? "md"}
          orientation={
            (values.orientation as RadioGroupProps["orientation"]) ?? "vertical"
          }
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "textarea":
      return (
        <TextareaDemo
          variant={(values.variant as TextareaProps["variant"]) ?? "surface"}
          size={(values.size as TextareaProps["size"]) ?? "md"}
          autoResize={values.autoResize !== false}
          showCount={values.showCount !== false}
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "field":
      return (
        <FieldDemo
          variant={(values.variant as FieldControlProps["variant"]) ?? "surface"}
          validationMode={
            (values.validationMode as FormProps["validationMode"]) ?? "onBlur"
          }
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "number-field":
      return (
        <NumberFieldDemo
          variant={
            (values.variant as NumberFieldGroupProps["variant"]) ?? "surface"
          }
          size={(values.size as NumberFieldGroupProps["size"]) ?? "md"}
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "popover":
      return (
        <PopoverDemo
          side={(values.side as PopoverContentProps["side"]) ?? "bottom"}
          showArrow={values.showArrow !== false}
          compact={compact}
        />
      );
    case "alert-dialog":
      return (
        <AlertDialogDemo
          intent={
            (values.intent as AlertDialogActionProps["intent"]) ?? "danger"
          }
          size={(values.size as AlertDialogContentProps["size"]) ?? "sm"}
          compact={compact}
        />
      );
    case "hover-card":
      return (
        <HoverCardDemo
          side={(values.side as HoverCardContentProps["side"]) ?? "bottom"}
          showArrow={values.showArrow !== false}
          compact={compact}
        />
      );
    case "sheet":
      return (
        <SheetDemo
          side={(values.side as SheetContentProps["side"]) ?? "right"}
          showClose={values.showClose !== false}
          compact={compact}
        />
      );
    case "context-menu":
      return <ContextMenuDemo compact={compact} />;
    case "accordion":
      return (
        <AccordionDemo
          variant={(values.variant as AccordionProps["variant"]) ?? "surface"}
          multiple={Boolean(values.multiple)}
          compact={compact}
        />
      );
    case "toggle-group":
      return (
        <ToggleGroupDemo
          variant={(values.variant as ToggleGroupProps["variant"]) ?? "surface"}
          size={(values.size as ToggleGroupProps["size"]) ?? "md"}
          multiple={values.multiple !== false}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "scroll-area":
      return (
        <ScrollAreaDemo
          variant={(values.variant as ScrollAreaProps["variant"]) ?? "surface"}
          orientation={
            (values.orientation as "vertical" | "horizontal") ?? "vertical"
          }
          compact={compact}
        />
      );
    case "card":
      return (
        <CardDemo
          variant={(values.variant as CardProps["variant"]) ?? "surface"}
          padding={(values.padding as CardProps["padding"]) ?? "md"}
          compact={compact}
        />
      );
    case "avatar":
      return (
        <AvatarDemo
          size={(values.size as AvatarProps["size"]) ?? "md"}
          shape={(values.shape as AvatarProps["shape"]) ?? "circle"}
          showStatus={values.showStatus !== false}
          compact={compact}
        />
      );
    case "progress":
      return (
        <ProgressDemo
          value={typeof values.value === "number" ? values.value : 65}
          tone={(values.tone as ProgressIndicatorProps["tone"]) ?? "accent"}
          size={(values.size as ProgressTrackProps["size"]) ?? "md"}
          indeterminate={Boolean(values.indeterminate)}
          compact={compact}
        />
      );
    case "separator":
      return (
        <SeparatorDemo
          orientation={
            (values.orientation as SeparatorProps["orientation"]) ?? "horizontal"
          }
          tone={(values.tone as SeparatorProps["tone"]) ?? "subtle"}
          compact={compact}
        />
      );
    case "skeleton":
      return (
        <SkeletonDemo
          animated={values.animated !== false}
          compact={compact}
        />
      );
    case "empty-state":
      return (
        <EmptyStateDemo
          variant={(values.variant as EmptyStateProps["variant"]) ?? "well"}
          size={(values.size as EmptyStateProps["size"]) ?? "md"}
          compact={compact}
        />
      );
    case "combobox":
      return (
        <ComboboxDemo
          variant={(values.variant as ComboboxInputGroupProps["variant"]) ?? "surface"}
          size={(values.size as ComboboxInputGroupProps["size"]) ?? "md"}
          multiple={Boolean(values.multiple)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "tag-input":
      return (
        <TagInputDemo
          variant={(values.variant as TagInputProps["variant"]) ?? "surface"}
          size={(values.size as TagInputProps["size"]) ?? "md"}
          invalid={Boolean(values.invalid)}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "calendar":
      return (
        <CalendarDemo
          mode={(values.mode as "single" | "range") ?? "range"}
          weekStartsOn={Number(values.weekStartsOn ?? 1) === 0 ? 0 : 1}
          variant={(values.variant as CalendarProps["variant"]) ?? "surface"}
          compact={compact}
        />
      );
    case "date-picker":
      return (
        <DatePickerDemo
          mode={(values.mode as "single" | "range") ?? "range"}
          size={(values.size as DatePickerProps["size"]) ?? "md"}
          showPresets={values.showPresets !== false}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "toast":
      return (
        <ToastDemo
          position={(values.position as ToastPosition) ?? "bottom-right"}
          sound={values.sound !== false}
          compact={compact}
        />
      );
    case "drawer":
      return (
        <DrawerDemo
          lowSnap={Number(values.lowSnap ?? 0.45) || 0.45}
          dismissible={values.dismissible !== false}
          compact={compact}
        />
      );
    case "navigation-menu":
      return (
        <NavigationMenuDemo
          size={(values.size as NavigationMenuTriggerProps["size"]) ?? "sm"}
          align={(values.align as "start" | "center") ?? "start"}
          compact={compact}
        />
      );
    case "tree-view":
      return (
        <TreeViewDemo
          selectionMode={(values.selectionMode as TreeViewProps["selectionMode"]) ?? "single"}
          size={(values.size as TreeViewProps["size"]) ?? "sm"}
          showBadges={values.showBadges !== false}
          compact={compact}
        />
      );
    case "resizable-panels":
      return (
        <ResizablePanelsDemo
          direction={(values.direction as ResizableDirection) ?? "horizontal"}
          withGrip={values.withGrip !== false}
          compact={compact}
        />
      );
    case "password-input":
      return (
        <PasswordInputDemo
          size={(values.size as PasswordInputProps["size"]) ?? "md"}
          showStrength={values.showStrength !== false}
          showChecklist={values.showChecklist !== false}
          compact={compact}
        />
      );
    case "formatted-input":
      return <FormattedInputDemo mode={(values.mode as FormattedInputMode) ?? "phone"} size={(values.size as "sm" | "md" | "lg") ?? "md"} compact={compact} />;
    case "rating":
      return <RatingDemo allowHalf={values.allowHalf !== false} size={(values.size as RatingProps["size"]) ?? "md"} tone={(values.tone as RatingProps["tone"]) ?? "warning"} readOnly={Boolean(values.readOnly)} compact={compact} />;
    case "copy-field":
      return <CopyFieldDemo variant={(values.variant as CopyFieldProps["variant"]) ?? "surface"} size={(values.size as CopyFieldProps["size"]) ?? "md"} maskable={values.maskable !== false} compact={compact} />;
    case "color-picker":
      return <ColorPickerDemo inline={values.inline !== false} showAlpha={values.showAlpha !== false} compact={compact} />;
    case "mention-input":
      return <MentionInputDemo size={(values.size as MentionInputProps["size"]) ?? "md"} withCommands={values.withCommands !== false} compact={compact} />;
    case "button-group":
      return (
        <ButtonGroupDemo
          orientation={(values.orientation as "horizontal" | "vertical") ?? "horizontal"}
          size={(values.size as "sm" | "md" | "lg") ?? "md"}
          compact={compact}
        />
      );
    case "input-group":
      return (
        <InputGroupDemo
          size={(values.size as "sm" | "md" | "lg") ?? "md"}
          invalid={Boolean(values.invalid)}
          compact={compact}
        />
      );
    case "item":
      return (
        <ItemDemo
          variant={(values.variant as ItemProps["variant"]) ?? "default"}
          size={(values.size as "default" | "sm" | "xs") ?? "default"}
          compact={compact}
        />
      );
    case "kbd":
      return <KbdDemo compact={compact} />;
    case "spinner":
      return <SpinnerDemo decorative={Boolean(values.decorative)} compact={compact} />;
    case "native-select":
      return (
        <NativeSelectDemo
          size={(values.size as "sm" | "md" | "lg") ?? "md"}
          invalid={Boolean(values.invalid)}
          compact={compact}
        />
      );
    default:
      return null;
  }
}
