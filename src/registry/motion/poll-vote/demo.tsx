"use client";

import * as React from "react";
import { PollVote, type PollVoteOption } from "./component";

export interface PollVoteDemoProps {
  allowChange?: boolean;
  allowClear?: boolean;
  compact?: boolean;
}

const DEMO_OPTIONS: PollVoteOption[] = [
  { id: "spring", label: "统一物理弹簧配方", votes: 42 },
  { id: "touch", label: "触屏防误触守卫", votes: 29 },
  { id: "a11y", label: "减弱动效完整回退", votes: 18 },
];

export function PollVoteDemo({
  allowChange = true,
  allowClear = false,
  compact = false,
}: PollVoteDemoProps) {
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <div className="flex w-full flex-col items-center gap-2.5">
      <PollVote
        question="下一批优先打磨哪一项细节？"
        options={compact ? DEMO_OPTIONS.slice(0, 2) : DEMO_OPTIONS}
        value={selected}
        onValueChange={setSelected}
        allowChange={allowChange}
        allowClear={allowClear}
      />
      {!compact && selected !== null ? (
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="rounded-pill border border-line bg-surface px-2.5 py-1 text-[11px] text-fg-secondary transition-colors hover:bg-surface-hover hover:text-fg"
        >
          清空重投
        </button>
      ) : null}
    </div>
  );
}
