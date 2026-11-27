"use client";

import { SongMistHero, type SongHeroMood } from "./component";

export function SongMistHeroDemo({
  mood = "morning",
  mistDensity = 0.75,
  compact = false,
}: {
  mood?: SongHeroMood;
  mistDensity?: number;
  compact?: boolean;
}) {
  return <SongMistHero mood={mood} mistDensity={mistDensity} compact={compact} />;
}
