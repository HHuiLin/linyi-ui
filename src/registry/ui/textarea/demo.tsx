"use client";

import { useState } from "react";
import { Textarea, type TextareaProps } from "./component";

export interface TextareaDemoProps {
  variant?: TextareaProps["variant"];
  size?: TextareaProps["size"];
  autoResize?: boolean;
  showCount?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function TextareaDemo({
  variant = "surface",
  size = "md",
  autoResize = true,
  showCount = true,
  invalid = false,
  disabled = false,
  compact = false,
}: TextareaDemoProps) {
  const [value, setValue] = useState(
    compact
      ? "输入发布说明或变更记录..."
      : "本次更新补齐了复选框、单选组与多行文本域基础原语，统一接入语义变量与键盘无障碍操作。"
  );

  if (compact) {
    return (
      <div className="w-full max-w-[230px]">
        <Textarea
          size="sm"
          variant="surface"
          minRows={2}
          maxRows={4}
          autoResize
          showCount
          maxLength={120}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="变更说明"
          placeholder="输入多行内容..."
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-1.5">
      <label
        htmlFor="demo-release-notes"
        className="block text-xs font-medium text-fg"
      >
        版本更新说明
      </label>
      <Textarea
        id="demo-release-notes"
        variant={variant}
        size={size}
        autoResize={autoResize}
        minRows={3}
        maxRows={7}
        showCount={showCount}
        maxLength={200}
        invalid={invalid}
        disabled={disabled}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="输入面向开发者与用户的版本变更说明"
        footer={<span>支持纯文本与换行，最多 200 字</span>}
      />
      {invalid && (
        <p className="text-[11px] text-danger" role="alert">
          版本说明不可为空，请补充核心变更内容后再提交。
        </p>
      )}
    </div>
  );
}
