"use client";

import { InkPaper, type InkPaperBrush, type InkPaperInk } from "./component";

export function InkPaperDemo({
  brush = "wet",
  ink = "dark",
  quantize = false,
  compact = false,
}: {
  brush?: InkPaperBrush;
  ink?: InkPaperInk;
  quantize?: boolean;
  compact?: boolean;
}) {
  return (
    <InkPaper
      key={`${brush}-${ink}-${quantize}`}
      height={compact ? 170 : 280}
      defaultBrush={brush}
      defaultInk={ink}
      defaultQuantize={quantize}
      controls
    />
  );
}
