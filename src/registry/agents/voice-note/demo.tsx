"use client";

import { VoiceNote } from "./component";

export interface VoiceNoteDemoProps {
  compact?: boolean;
}

export function VoiceNoteDemo({ compact = false }: VoiceNoteDemoProps) {
  return (
    <div className={compact ? "w-full max-w-[220px]" : "w-full max-w-sm"}>
      <VoiceNote />
    </div>
  );
}
