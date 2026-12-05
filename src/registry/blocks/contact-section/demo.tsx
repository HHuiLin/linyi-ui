"use client";

import * as React from "react";
import { ContactSection } from "./component";

export function ContactSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <ContactSection
        description={compact ? null : undefined}
      />
    </div>
  );
}
