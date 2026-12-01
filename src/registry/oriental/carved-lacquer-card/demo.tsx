"use client";

import { CarvedLacquerCard, type LacquerCraft } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function CarvedLacquerCardDemo({
  lacquer: lacquerProp = "cinnabar",
  polish = 0.85,
  compact = false,
  onLacquerChange,
}: {
  lacquer?: LacquerCraft;
  polish?: number;
  compact?: boolean;
  onLacquerChange?: (lacquer: LacquerCraft) => void;
}) {
  const [lacquer, setLacquer] = useSyncedState(lacquerProp);
  return (
    <CarvedLacquerCard
      lacquer={lacquer}
      polish={polish}
      compact={compact}
      onLacquerChange={(next) => {
        setLacquer(next);
        onLacquerChange?.(next);
      }}
    />
  );
}
