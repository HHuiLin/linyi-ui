"use client";

import * as React from "react";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "./component";

export interface NativeSelectDemoProps {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  compact?: boolean;
}

export function NativeSelectDemo({
  size = "md",
  invalid = false,
  compact = false,
}: NativeSelectDemoProps) {
  const id = React.useId();
  const [value, setValue] = React.useState("zh");

  if (compact) {
    return (
      <NativeSelect aria-label="语言" size="sm" defaultValue="zh">
        <NativeSelectOption value="zh">中文</NativeSelectOption>
        <NativeSelectOption value="en">英文</NativeSelectOption>
      </NativeSelect>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 py-2">
      <label htmlFor={id} className="text-xs font-medium text-fg">
        语言
      </label>
      <NativeSelect
        id={id}
        size={size}
        invalid={invalid}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <NativeSelectOptGroup label="东亚">
          <NativeSelectOption value="zh">中文</NativeSelectOption>
          <NativeSelectOption value="ja">日文</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="欧洲">
          <NativeSelectOption value="en">英文</NativeSelectOption>
          <NativeSelectOption value="fr">法文</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </div>
  );
}
