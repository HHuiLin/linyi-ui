"use client";

import { useState } from "react";
import { AvatarGroup, type AvatarItem } from "./component";

const TEAM: AvatarItem[] = [
  { initials: "LY", name: "林意", role: "设计系统", accent: true },
  { initials: "AK", name: "陈可", role: "动效工程" },
  { initials: "ZN", name: "周宁", role: "前端架构" },
  { initials: "MQ", name: "孟晴", role: "交互研究" },
  { initials: "SX", name: "沈溪", role: "图形着色" },
  { initials: "HR", name: "何然", role: "可访问性" },
];

export interface AvatarGroupDemoProps {
  compact?: boolean;
}

export function AvatarGroupDemo({ compact = false }: AvatarGroupDemoProps) {
  const [selected, setSelected] = useState<AvatarItem>(TEAM[0]);
  const [limit, setLimit] = useState<number>(4);

  if (compact) {
    return (
      <AvatarGroup
        items={TEAM.slice(0, 4)}
        size="md"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <AvatarGroup
        items={TEAM}
        max={limit}
        onSelect={(item) => setSelected(item)}
      />

      <div className="flex items-center gap-3 rounded-well border border-line bg-surface px-3.5 py-2 text-xs">
        <span className="font-medium text-fg">{selected.name}</span>
        {selected.role && (
          <span className="text-fg-muted">{selected.role}</span>
        )}
        <button
          type="button"
          onClick={() => setLimit((prev) => (prev === 4 ? 6 : 4))}
          className="ml-1 rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 font-mono-num text-[10px] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg cursor-pointer"
        >
          {limit === 4 ? "展开全部" : "折叠为 +2"}
        </button>
      </div>
    </div>
  );
}
