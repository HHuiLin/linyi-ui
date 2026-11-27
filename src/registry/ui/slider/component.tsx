"use client";

import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cn } from "@/lib/cn";

export interface SliderProps extends React.ComponentPropsWithRef<typeof BaseSlider.Root> {
  label?: string;
  unit?: string;
  showValue?: boolean;
  showTicks?: boolean;
  tickCount?: number;
}

export function Slider({
  className,
  label,
  unit = "",
  showValue = false,
  showTicks = false,
  tickCount = 5,
  value,
  defaultValue,
  ...props
}: SliderProps) {
  const initialVal = value ?? defaultValue;
  const thumbCount = Array.isArray(initialVal) ? initialVal.length : 1;

  return (
    <BaseSlider.Root
      value={value}
      defaultValue={defaultValue}
      className={cn("w-full select-none space-y-2", className)}
      {...props}
    >
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? <span className="font-medium text-fg">{label}</span> : <span />}
          {showValue && (
            <BaseSlider.Value className="font-mono-num text-accent">
              {(formattedValues) =>
                formattedValues.length > 1
                  ? `${formattedValues[0]}${unit} – ${formattedValues[1]}${unit}`
                  : `${formattedValues[0]}${unit}`
              }
            </BaseSlider.Value>
          )}
        </div>
      )}

      <BaseSlider.Control className="relative flex w-full touch-none items-center py-2 cursor-pointer data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed">
        <BaseSlider.Track className="relative h-1.5 w-full rounded-full bg-well border border-line-well overflow-visible">
          <BaseSlider.Indicator className="h-full rounded-full bg-accent" />
          {Array.from({ length: thumbCount }).map((_, idx) => (
            <BaseSlider.Thumb
              key={idx}
              index={idx}
              className="block w-4 h-4 rounded-full bg-white border-[1.5px] border-accent shadow-[0_2px_6px_rgba(0,0,0,0.22)] transition-transform duration-150 hover:scale-110 active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>

      {showTicks && tickCount >= 2 && (
        <div className="flex items-center justify-between px-0.5" aria-hidden="true">
          {Array.from({ length: tickCount }).map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "w-px bg-line-strong",
                idx === 0 || idx === tickCount - 1 ? "h-2" : "h-1.5 opacity-70"
              )}
            />
          ))}
        </div>
      )}
    </BaseSlider.Root>
  );
}
