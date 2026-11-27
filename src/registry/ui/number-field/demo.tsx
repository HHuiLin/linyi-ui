"use client";

import { useId, useState } from "react";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
  type NumberFieldGroupProps,
} from "./component";

export interface NumberFieldDemoProps {
  variant?: NumberFieldGroupProps["variant"];
  size?: NumberFieldGroupProps["size"];
  invalid?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function NumberFieldDemo({
  variant = "surface",
  size = "md",
  invalid = false,
  disabled = false,
  compact = false,
}: NumberFieldDemoProps) {
  const [value, setValue] = useState<number | null>(24);
  const id = useId();

  if (compact) {
    return (
      <div className="w-full max-w-[180px]">
        <NumberField
          value={value}
          onValueChange={setValue}
          min={0}
          max={100}
          step={2}
        >
          <NumberFieldGroup size="sm" variant="surface">
            <NumberFieldDecrement />
            <NumberFieldInput aria-label="并发上限" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs space-y-2">
      <NumberField
        id={id}
        value={value}
        onValueChange={setValue}
        min={0}
        max={100}
        step={1}
        largeStep={10}
        disabled={disabled}
      >
        <NumberFieldScrubArea>
          <label htmlFor={id} className="cursor-ew-resize">
            并发工作线程（左右拖拽标签可微调）
          </label>
        </NumberFieldScrubArea>

        <NumberFieldGroup variant={variant} size={size} invalid={invalid}>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>

      {invalid ? (
        <p className="text-[11px] text-danger" role="alert">
          当前数值超出配额阈值，请下调至允许范围内。
        </p>
      ) : (
        <p className="font-mono-num text-[11px] text-fg-muted">
          允许范围 0 – 100 · 当前值 {value ?? "空"} · 按住 Shift + ↑/↓ 步进 10
        </p>
      )}
    </div>
  );
}
