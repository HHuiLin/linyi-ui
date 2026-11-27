"use client";

import { BambooSlipsLedger, type SlipWoodTone } from "./component";

export function BambooSlipsLedgerDemo({
  woodTone = "bamboo",
  compact = false,
}: {
  woodTone?: SlipWoodTone;
  compact?: boolean;
}) {
  return <BambooSlipsLedger woodTone={woodTone} compact={compact} />;
}
