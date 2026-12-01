"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { Input, type InputProps } from "./component";

export interface InputDemoProps {
  variant?: InputProps["variant"];
  size?: InputProps["size"];
  invalid?: boolean;
  success?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function InputDemo({
  variant = "surface",
  size = "md",
  invalid = false,
  success = false,
  disabled = false,
  compact = false,
}: InputDemoProps) {
  const [value, setValue] = useState(compact ? "" : "linyi-ui");

  if (compact) {
    return (
      <div className="w-full max-w-[230px]">
        <Input
          size="sm"
          variant="surface"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="搜索组件..."
          leading={<Search className="w-3.5 h-3.5" />}
          trailing={
            value ? (
              <button
                type="button"
                onClick={() => setValue("")}
                aria-label="清空输入"
                className="text-fg-muted hover:text-fg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="font-mono-num text-[10px] text-fg-muted">⌘K</kbd>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="space-y-1.5">
        <label htmlFor="demo-project-slug" className="block text-xs font-medium text-fg">
          项目标识
        </label>
        <Input
          id="demo-project-slug"
          variant={variant}
          size={size}
          invalid={invalid}
          success={success}
          disabled={disabled}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="输入项目名称"
          leading={<Search className="w-3.5 h-3.5" />}
          trailing={
            value && !disabled ? (
              <button
                type="button"
                onClick={() => setValue("")}
                aria-label="清空输入"
                className="text-fg-muted hover:text-fg p-0.5 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null
          }
        />
        {invalid ? (
          <p className="text-[11px] text-danger" role="alert">
            标识格式不符合规范，请仅使用小写字母与连字符。
          </p>
        ) : (
          <p className="font-mono-num text-[11px] text-fg-muted">
            已输入 {value.length} 字符
          </p>
        )}
      </div>
    </div>
  );
}
