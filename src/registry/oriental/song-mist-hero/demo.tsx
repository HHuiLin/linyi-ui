"use client";

import { SongMistHero, type SongHeroMood } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function SongMistHeroDemo({
  mood: moodProp = "morning",
  mistDensity = 0.75,
  compact = false,
  onMoodChange,
}: {
  mood?: SongHeroMood;
  mistDensity?: number;
  compact?: boolean;
  onMoodChange?: (mood: SongHeroMood) => void;
}) {
  const [mood, setMood] = useSyncedState(moodProp);
  return (
    <SongMistHero
      mood={mood}
      mistDensity={mistDensity}
      compact={compact}
      onMoodChange={(next) => {
        setMood(next);
        onMoodChange?.(next);
      }}
    />
  );
}
