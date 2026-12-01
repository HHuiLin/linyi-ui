"use client";

import * as React from "react";
import { Rating, type RatingProps } from "./component";

export interface RatingDemoProps {
  allowHalf?: boolean;
  size?: RatingProps["size"];
  tone?: RatingProps["tone"];
  readOnly?: boolean;
  compact?: boolean;
}

const LABELS = ["未评分", "很不满意", "不太满意", "一般", "满意", "非常满意"];

export function RatingDemo({
  allowHalf = true,
  size = "md",
  tone = "warning",
  readOnly = false,
  compact = false,
}: RatingDemoProps) {
  const [value, setValue] = React.useState(3.5);
  const labelId = React.useId();

  return (
    <div className="flex flex-col items-center gap-2">
      <span id={labelId} className="text-xs font-medium text-fg">
        这次发布体验如何
      </span>
      <Rating
        aria-labelledby={labelId}
        value={value}
        onValueChange={setValue}
        allowHalf={allowHalf}
        size={size}
        tone={tone}
        readOnly={readOnly}
      />
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          {value.toFixed(allowHalf ? 1 : 0)} / 5 · {LABELS[Math.ceil(value)]}
        </span>
      )}
    </div>
  );
}
