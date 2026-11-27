"use client";

import { useState } from "react";
import {
  Checkbox,
  CheckboxCard,
  CheckboxGroup,
  type CheckboxProps,
} from "./component";

export interface CheckboxDemoProps {
  variant?: "default" | "card";
  size?: CheckboxProps["size"];
  invalid?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

const ALL_MODULES = ["tokens", "primitives", "motion"];

const MODULE_ITEMS = [
  {
    value: "tokens",
    label: "语义色彩变量",
    description: "同步导出浅深主题、密度尺度与图表调色盘。",
    meta: "3.2 KB",
  },
  {
    value: "primitives",
    label: "基础交互原语",
    description: "包含按钮、输入框、复选框与单选组等表单核心件。",
    meta: "14.6 KB",
  },
  {
    value: "motion",
    label: "物理动效预设",
    description: "注入统一低质量弹簧参数，避免生硬线性过渡。",
    meta: "1.1 KB",
  },
];

export function CheckboxDemo({
  variant = "default",
  size = "md",
  invalid = false,
  disabled = false,
  compact = false,
}: CheckboxDemoProps) {
  const [selected, setSelected] = useState<string[]>(["tokens", "primitives"]);

  if (compact) {
    return (
      <CheckboxGroup
        value={selected}
        onValueChange={setSelected}
        allValues={ALL_MODULES}
        className="w-full max-w-[220px] gap-2"
      >
        <label className="flex items-center gap-2.5 text-xs font-medium text-fg cursor-pointer">
          <Checkbox parent size="sm" />
          <span>全选导出模块</span>
          <span className="ml-auto font-mono-num text-[11px] text-fg-muted">
            {selected.length}/{ALL_MODULES.length}
          </span>
        </label>
        <div className="pl-5 space-y-1.5 border-l border-line ml-2">
          {MODULE_ITEMS.slice(0, 2).map((item) => (
            <label
              key={item.value}
              className="flex items-center gap-2 text-xs text-fg-secondary cursor-pointer"
            >
              <Checkbox value={item.value} size="sm" />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </CheckboxGroup>
    );
  }

  if (variant === "card") {
    return (
      <div className="w-full max-w-sm space-y-2.5">
        <CheckboxGroup
          value={selected}
          onValueChange={setSelected}
          disabled={disabled}
          aria-label="导出配置项"
        >
          {MODULE_ITEMS.map((item) => (
            <CheckboxCard
              key={item.value}
              value={item.value}
              size={size}
              invalid={invalid}
              disabled={disabled}
              label={item.label}
              description={item.description}
              trailing={item.meta}
            />
          ))}
        </CheckboxGroup>
        {invalid ? (
          <p className="text-[11px] text-danger" role="alert">
            请至少保留一项基础配置后再生成产物。
          </p>
        ) : (
          <p className="font-mono-num text-[11px] text-fg-muted">
            已选择 {selected.length} / {MODULE_ITEMS.length} 项模块
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-3">
      <CheckboxGroup
        value={selected}
        onValueChange={setSelected}
        allValues={ALL_MODULES}
        disabled={disabled}
        aria-label="组件包导出选项"
        className="rounded-well border border-line bg-surface p-3.5"
      >
        <label className="flex items-center gap-2.5 pb-2.5 border-b border-line cursor-pointer has-[[data-disabled]]:cursor-not-allowed">
          <Checkbox parent size={size} invalid={invalid} />
          <span className="text-xs font-medium text-fg">导出全部核心模块</span>
          <span className="ml-auto font-mono-num text-[11px] text-fg-muted">
            {selected.length}/{ALL_MODULES.length}
          </span>
        </label>

        <div className="space-y-2.5 pt-1 pl-1">
          {MODULE_ITEMS.map((item) => (
            <label
              key={item.value}
              className="flex items-start gap-2.5 cursor-pointer has-[[data-disabled]]:cursor-not-allowed"
            >
              <Checkbox
                value={item.value}
                size={size}
                invalid={invalid}
                className="mt-0.5"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-fg">{item.label}</span>
                <span className="block text-[11px] text-fg-muted">
                  {item.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </CheckboxGroup>

      {invalid && (
        <p className="text-[11px] text-danger" role="alert">
          当前选择未通过校验，请核对必选模块后重试。
        </p>
      )}
    </div>
  );
}
