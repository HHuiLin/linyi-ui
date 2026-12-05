"use client";

import { FaqSection } from "./component";

export function FaqSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <FaqSection searchable={!compact} />
    </div>
  );
}
