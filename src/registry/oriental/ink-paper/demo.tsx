"use client";

import * as React from "react";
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
  const [sheet, setSheet] = React.useState(0);
  return (
    <div className="w-full space-y-3">
      <InkPaper
        key={`${brush}-${ink}-${quantize}-${sheet}`}
        height={compact ? 170 : 340}
        defaultBrush={brush}
        defaultInk={ink}
        defaultQuantize={quantize}
        controls={false}
      />
      {!compact && (
        <button
          type="button"
          onClick={() => setSheet((n) => n + 1)}
          className="ui-btn ui-btn-solid px-3.5 min-h-[30px] text-[11px]"
        >
          <span>换一张纸</span>
        </button>
      )}
    </div>
  );
}
