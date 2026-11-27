"use client";

import { DotMatrixLoader, type DotMatrixMode } from "./component";

export interface DotMatrixLoaderDemoProps {
  mode?: DotMatrixMode;
  speed?: number;
  grid?: number;
  compact?: boolean;
}

export function DotMatrixLoaderDemo({
  mode = "wave",
  speed = 1.2,
  grid = 7,
  compact = false,
}: DotMatrixLoaderDemoProps) {
  if (compact) {
    return (
      <div className="scale-[0.88] origin-center">
        <DotMatrixLoader mode={mode} speed={speed} gridSize={grid} showInlineControls={false} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[280px]">
      <DotMatrixLoader mode={mode} speed={speed} gridSize={grid} showInlineControls />
    </div>
  );
}
