"use client";

import { useState } from "react";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
  type RadioGroupItemProps,
  type RadioGroupProps,
} from "./component";

export interface RadioGroupDemoProps {
  variant?: "list" | "card";
  size?: RadioGroupItemProps["size"];
  orientation?: RadioGroupProps["orientation"];
  invalid?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

const PRESET_OPTIONS = [
  {
    value: "xuan",
    label: "东方素宣",
    description: "暖宣纸底色配朱砂强调，保留克制纸纤层次。",
    tag: "默认",
  },
  {
    value: "neutral",
    label: "现代中性",
    description: "纯中性灰阶底座，适合数据中后台与通用业务。",
    tag: "通用",
  },
  {
    value: "compact",
    label: "紧凑表格",
    description: "缩小行高与容器内边距，提升高密度视图效率。",
    tag: "高效",
  },
];

export function RadioGroupDemo({
  variant = "card",
  size = "md",
  orientation = "vertical",
  invalid = false,
  disabled = false,
  compact = false,
}: RadioGroupDemoProps) {
  const [value, setValue] = useState("xuan");

  if (compact) {
    return (
      <RadioGroup
        value={value}
        onValueChange={setValue}
        aria-label="选择主题预设"
        className="w-full max-w-[220px] gap-2"
      >
        {PRESET_OPTIONS.slice(0, 2).map((opt) => (
          <RadioGroupCard
            key={opt.value}
            value={opt.value}
            size="sm"
            label={opt.label}
            trailing={opt.tag}
            cardClassName="px-3 py-2"
          />
        ))}
      </RadioGroup>
    );
  }

  return (
    <div className="w-full max-w-md space-y-2.5">
      <RadioGroup
        value={value}
        onValueChange={setValue}
        orientation={orientation}
        invalid={invalid}
        disabled={disabled}
        aria-label="选择界面主题方案"
      >
        {variant === "card"
          ? PRESET_OPTIONS.map((opt) => (
              <RadioGroupCard
                key={opt.value}
                value={opt.value}
                size={size}
                label={opt.label}
                description={orientation === "vertical" ? opt.description : undefined}
                trailing={opt.tag}
                cardClassName={orientation === "horizontal" ? "flex-1 min-w-[120px]" : undefined}
              />
            ))
          : PRESET_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-start gap-2.5 cursor-pointer has-[[data-disabled]]:cursor-not-allowed"
              >
                <RadioGroupItem
                  value={opt.value}
                  size={size}
                  className="mt-0.5"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-fg">
                    {opt.label}
                  </span>
                  {orientation === "vertical" && (
                    <span className="block text-[11px] text-fg-muted">
                      {opt.description}
                    </span>
                  )}
                </span>
              </label>
            ))}
      </RadioGroup>

      {invalid ? (
        <p className="text-[11px] text-danger" role="alert">
          所选预设与当前项目配置冲突，请重新切换。
        </p>
      ) : (
        <p className="font-mono-num text-[11px] text-fg-muted">
          当前选中：{PRESET_OPTIONS.find((item) => item.value === value)?.label ?? value}
        </p>
      )}
    </div>
  );
}
