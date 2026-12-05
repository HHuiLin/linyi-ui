"use client";

import * as React from "react";
import { ContactSection } from "./component";

export function ContactSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <ContactSection
        eyebrow="联系"
        title="有问题，直接问我们"
        description={compact ? undefined : "选一个主题写下来，会转给负责的同事。"}
      />
    </div>
  );
}
