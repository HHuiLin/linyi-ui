"use client";

import { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
} from "lucide-react";
import {
  ToggleGroup,
  ToggleGroupItem,
  type ToggleGroupProps,
} from "./component";

export interface ToggleGroupDemoProps {
  variant?: ToggleGroupProps["variant"];
  size?: ToggleGroupProps["size"];
  multiple?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function ToggleGroupDemo({
  variant = "surface",
  size = "md",
  multiple = true,
  disabled = false,
  compact = false,
}: ToggleGroupDemoProps) {
  const [formats, setFormats] = useState<string[]>(["bold"]);
  const [align, setAlign] = useState<string[]>(["left"]);

  if (compact) {
    return (
      <ToggleGroup
        value={align}
        onValueChange={(next) => {
          if (next.length > 0) setAlign(next);
        }}
        size="sm"
        aria-label="对齐方式"
      >
        <ToggleGroupItem value="left" aria-label="左对齐">
          <AlignLeft className="size-3.5" aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="居中对齐">
          <AlignCenter className="size-3.5" aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="右对齐">
          <AlignRight className="size-3.5" aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <ToggleGroup
        variant={variant}
        size={size}
        multiple={multiple}
        disabled={disabled}
        value={formats}
        onValueChange={setFormats}
        aria-label="文本样式工具栏"
      >
        <ToggleGroupItem value="bold" aria-label="加粗">
          <Bold className="size-3.5" aria-hidden="true" />
          <span>加粗</span>
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="斜体">
          <Italic className="size-3.5" aria-hidden="true" />
          <span>斜体</span>
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="下划线">
          <Underline className="size-3.5" aria-hidden="true" />
          <span>下划线</span>
        </ToggleGroupItem>
      </ToggleGroup>

      <p className="font-mono-num text-[11px] text-fg-muted">
        当前激活：{formats.length > 0 ? formats.join(" · ") : "无"}
      </p>
    </div>
  );
}
