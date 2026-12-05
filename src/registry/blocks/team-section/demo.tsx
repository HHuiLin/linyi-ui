"use client";

import * as React from "react";
import { TeamSection } from "./component";

export function TeamSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <TeamSection
        eyebrow="团队"
        title="做这些组件的人"
        description={compact ? undefined : "八个人，分在设计、工程和运营三组。点开卡片看每个人在管什么。"}
      />
    </div>
  );
}
