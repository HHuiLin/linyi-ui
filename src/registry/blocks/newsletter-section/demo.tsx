"use client";

import * as React from "react";
import { NewsletterSection } from "./component";

export function NewsletterSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <NewsletterSection
        description={compact ? null : undefined}
      />
    </div>
  );
}
