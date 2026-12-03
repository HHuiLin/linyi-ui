"use client";

import * as React from "react";
import {
  MuteToggle,
  type MuteToggleSlashTone,
  type MuteToggleVariant,
} from "./component";

export interface MuteToggleDemoProps {
  variant?: MuteToggleVariant;
  slashTone?: MuteToggleSlashTone;
  compact?: boolean;
}

export function MuteToggleDemo({
  variant = "outline",
  slashTone = "accent",
  compact = false,
}: MuteToggleDemoProps) {
  const [muted, setMuted] = React.useState(false);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <MuteToggle
        muted={muted}
        onMutedChange={setMuted}
        variant={variant}
        slashTone={slashTone}
      />
      {!compact ? (
        <>
          <span className="min-w-[4.5em] text-xs text-fg-secondary">
            {muted ? "已静音" : "声音开启"}
          </span>
          <MuteToggle
            defaultMuted
            variant="ghost"
            slashTone={slashTone}
            label="麦克风静音"
          />
        </>
      ) : null}
    </div>
  );
}
