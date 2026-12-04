"use client";

import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { cva, type VariantProps } from "class-variance-authority";
import { Minus, MoveHorizontal, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { rollRecipe } from "@/lib/motion";

export const numberFieldGroupVariants = cva(
  [
    "ui-focus-within ui-invalid-ring ui-disabled inline-flex w-full items-stretch overflow-hidden rounded-control border transition-[border-color,background-color,box-shadow] duration-150 text-fg",
  ].join(" "),
  {
    variants: {
      variant: {
        surface: "bg-surface border-line hover:border-line-strong",
        well: "bg-well border-line-well hover:border-line-strong",
      },
      size: {
        sm: "h-control-sm text-xs",
        md: "h-control-md text-xs",
        lg: "h-control-lg text-sm",
      },
      invalid: {
        true: "border-danger hover:border-danger",
        false: "",
      },
    },
    defaultVariants: {
      variant: "surface",
      size: "md",
      invalid: false,
    },
  }
);

export const numberFieldStepButtonVariants = cva(
  [
    "ui-disabled inline-flex shrink-0 items-center justify-center text-fg-secondary cursor-pointer select-none outline-none touch-manipulation",
    "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
    "hover:not([data-disabled]):bg-surface-hover hover:not([data-disabled]):text-fg",
    "active:not([data-disabled]):bg-surface-active active:not([data-disabled]):scale-[0.94]",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "w-8",
        md: "w-9",
        lg: "w-10",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const NumberFieldSizeContext = React.createContext<"sm" | "md" | "lg">("md");

interface NumberFieldRollContextValue {
  value: number | null;
  direction: 1 | -1;
  version: number;
}

const NumberFieldRollContext = React.createContext<NumberFieldRollContextValue>({
  value: null,
  direction: 1,
  version: 0,
});

export type NumberFieldProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Root>,
  "className"
> & {
  className?: string;
};

export function NumberField({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: NumberFieldProps) {
  const [innerValue, setInnerValue] = React.useState<number | null>(
    valueProp ?? defaultValue ?? null
  );
  const currentValue = valueProp !== undefined ? valueProp : innerValue;
  const prevRef = React.useRef<number | null>(currentValue);
  const [rollState, setRollState] = React.useState<{ direction: 1 | -1; version: number }>({
    direction: 1,
    version: 0,
  });

  React.useEffect(() => {
    const prev = prevRef.current;
    if (currentValue !== prev) {
      const direction: 1 | -1 =
        prev !== null && currentValue !== null && currentValue < prev ? -1 : 1;
      prevRef.current = currentValue;
      setRollState((s) => ({ direction, version: s.version + 1 }));
    }
  }, [currentValue]);

  const ctx = React.useMemo<NumberFieldRollContextValue>(
    () => ({ value: currentValue, direction: rollState.direction, version: rollState.version }),
    [currentValue, rollState.direction, rollState.version]
  );

  return (
    <NumberFieldRollContext.Provider value={ctx}>
      <BaseNumberField.Root
        data-slot="number-field"
        value={valueProp}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          if (valueProp === undefined) setInnerValue(next);
          onValueChange?.(next, details);
        }}
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      />
    </NumberFieldRollContext.Provider>
  );
}

export type NumberFieldScrubAreaProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.ScrubArea>,
  "className"
> & {
  className?: string;
};

export function NumberFieldScrubArea({
  className,
  children,
  ...props
}: NumberFieldScrubAreaProps) {
  return (
    <BaseNumberField.ScrubArea
      data-slot="number-field-scrub-area"
      className={cn(
        "inline-flex w-fit items-center gap-1.5 cursor-ew-resize select-none text-xs font-medium text-fg",
        className
      )}
      {...props}
    >
      {children}
      <BaseNumberField.ScrubAreaCursor className="drop-shadow-sm">
        <span className="inline-flex items-center justify-center rounded-pill bg-inverse px-1.5 py-0.5 text-fg-inverse">
          <MoveHorizontal className="size-3" aria-hidden="true" />
        </span>
      </BaseNumberField.ScrubAreaCursor>
    </BaseNumberField.ScrubArea>
  );
}

export interface NumberFieldGroupProps
  extends Omit<
      React.ComponentPropsWithRef<typeof BaseNumberField.Group>,
      "className"
    >,
    VariantProps<typeof numberFieldGroupVariants> {
  className?: string;
}

export function NumberFieldGroup({
  className,
  variant = "surface",
  size = "md",
  invalid = false,
  ...props
}: NumberFieldGroupProps) {
  const resolvedVariant = variant ?? "surface";
  const resolvedSize = size ?? "md";
  return (
    <NumberFieldSizeContext.Provider value={resolvedSize}>
      <BaseNumberField.Group
        data-slot="number-field-group"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        data-invalid={invalid ? "true" : undefined}
        className={cn(
          numberFieldGroupVariants({ variant: resolvedVariant, size: resolvedSize, invalid }),
          className
        )}
        {...props}
      />
    </NumberFieldSizeContext.Provider>
  );
}

export type NumberFieldDecrementProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Decrement>,
  "className"
> & {
  className?: string;
};

export function NumberFieldDecrement({
  className,
  children,
  ...props
}: NumberFieldDecrementProps) {
  const size = React.useContext(NumberFieldSizeContext);
  return (
    <BaseNumberField.Decrement
      data-slot="number-field-decrement"
      data-size={size}
      aria-label="减少数值"
      className={cn(
        numberFieldStepButtonVariants({ size }),
        "border-r border-line",
        className
      )}
      {...props}
    >
      {children ?? <Minus className="size-3.5" aria-hidden="true" />}
    </BaseNumberField.Decrement>
  );
}

export type NumberFieldIncrementProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Increment>,
  "className"
> & {
  className?: string;
};

export function NumberFieldIncrement({
  className,
  children,
  ...props
}: NumberFieldIncrementProps) {
  const size = React.useContext(NumberFieldSizeContext);
  return (
    <BaseNumberField.Increment
      data-slot="number-field-increment"
      data-size={size}
      aria-label="增加数值"
      className={cn(
        numberFieldStepButtonVariants({ size }),
        "border-l border-line",
        className
      )}
      {...props}
    >
      {children ?? <Plus className="size-3.5" aria-hidden="true" />}
    </BaseNumberField.Increment>
  );
}

export type NumberFieldInputProps = Omit<
  React.ComponentPropsWithRef<typeof BaseNumberField.Input>,
  "className"
> & {
  className?: string;
};

export function NumberFieldInput({
  className,
  ref,
  onFocus,
  onBlur,
  ...props
}: NumberFieldInputProps) {
  const { value, direction, version } = React.useContext(NumberFieldRollContext);
  const reduce = useReducedMotion() ?? false;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = React.useState(false);
  const [displayText, setDisplayText] = React.useState("");

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    setDisplayText(el.value);
  }, [value, version, focused]);

  const mergeRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref && "current" in ref) {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
      }
    },
    [ref]
  );

  const showRoller = !focused && displayText.length > 0;
  const recipe = rollRecipe(reduce, "%", direction);
  const chars = Array.from(displayText);

  return (
    <span className="relative flex min-w-0 flex-1 items-center">
      <BaseNumberField.Input
        ref={mergeRef}
        data-slot="number-field-input"
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        className={cn(
          "w-full min-w-0 flex-1 bg-transparent px-2.5 text-center font-mono-num text-inherit outline-none focus-visible:outline-none disabled:cursor-not-allowed",
          showRoller && "text-transparent caret-fg selection:text-fg",
          className
        )}
        {...props}
      />
      {showRoller && (
        <span
          aria-hidden="true"
          data-slot="number-field-roller"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-2.5 font-mono-num text-inherit"
        >
          {chars.map((char, idx) => {
            // 从末位对齐索引，让个位、十位等固定列各自按位滚动
            const placeKey = chars.length - 1 - idx;
            const isDigit = char >= "0" && char <= "9";
            if (!isDigit) {
              return (
                <span key={`sep-${placeKey}`} className="inline-block">
                  {char}
                </span>
              );
            }
            return (
              <span
                key={`col-${placeKey}`}
                className="relative inline-flex h-[1.25em] items-center justify-center overflow-hidden"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={`${placeKey}-${char}`}
                    initial={recipe.initial}
                    animate={recipe.animate}
                    exit={recipe.exit}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                </AnimatePresence>
              </span>
            );
          })}
        </span>
      )}
    </span>
  );
}
