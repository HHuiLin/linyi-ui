"use client";

import { FileDiff, type FileDiffLine } from "./component";

export interface FileDiffDemoProps {
  compact?: boolean;
}

const COMPACT_LINES: FileDiffLine[] = [
  { type: "context", oldLine: 18, newLine: 18, content: ".lg-btn {" },
  { type: "remove", oldLine: 19, content: "  backdrop-filter: blur(20px);" },
  { type: "add", newLine: 19, content: "  backdrop-filter: blur(2.4px) saturate(185%);" },
];

const FULL_LINES: FileDiffLine[] = [
  { type: "context", oldLine: 400, newLine: 400, content: ".lg-btn {" },
  { type: "context", oldLine: 401, newLine: 401, content: "  font-weight: 500;" },
  { type: "remove", oldLine: 402, content: "  backdrop-filter: blur(20px);" },
  { type: "remove", oldLine: 403, content: "  border: 1px solid rgba(255, 255, 255, 0.25);" },
  { type: "add", newLine: 402, content: "  backdrop-filter: blur(2.4px) saturate(185%) brightness(1.06);" },
  { type: "add", newLine: 403, content: "  border: none;" },
  { type: "add", newLine: 404, content: "  isolation: isolate;" },
  { type: "context", oldLine: 404, newLine: 405, content: "}" },
];

export function FileDiffDemo({ compact = false }: FileDiffDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[248px]">
        <FileDiff filePath="button.css" lines={COMPACT_LINES} collapsible={false} compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[490px]">
      <FileDiff
        filePath="src/app/globals.css"
        hunkHeader="@@ -400,5 +400,6 @@ Optical Liquid Glass Button"
        lines={FULL_LINES}
      />
    </div>
  );
}
