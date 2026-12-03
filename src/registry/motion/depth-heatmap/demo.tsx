"use client";

import * as React from "react";
import { DepthHeatmap } from "./component";

/** 虚构标的的挂单热力，确定性生成后每隔一会儿推进一列 */
function makeRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const ROWS = 18;
const TOP = 38.6;
const STEP = 0.02;
const PRICES = Array.from({ length: ROWS }, (_, i) => Math.round((TOP - i * STEP) * 100) / 100);

function column(rand: () => number, mid: number) {
  return PRICES.map((p) => {
    const dist = Math.abs(p - mid) / STEP;
    const wall = Math.abs(p - 38.3) < 0.001 || Math.abs(p - 38.52) < 0.001 ? 2600 : 0;
    return Math.max(0, Math.round(wall + 1800 * Math.exp(-dist / 5) * (0.4 + rand() * 0.9) - 120));
  });
}

function stamp(i: number) {
  const m = 30 + i;
  return `${10 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}

function build(count: number) {
  const rand = makeRand(5);
  let mid = 38.42;
  const times: string[] = [];
  const values: number[][] = [];
  const trail: number[] = [];
  for (let i = 0; i < count; i++) {
    mid = Math.min(38.54, Math.max(38.3, mid + (rand() - 0.5) * 0.05));
    times.push(stamp(i));
    values.push(column(rand, mid));
    trail.push(Math.round(mid * 100) / 100);
  }
  return { times, values, trail, rand, mid, next: count };
}

export function DepthHeatmapDemo({ compact = false }: { compact?: boolean }) {
  const seed = React.useMemo(() => build(compact ? 16 : 28), [compact]);
  const [state, setState] = React.useState(seed);
  const [live, setLive] = React.useState(!compact);

  React.useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      setState((s) => {
        const mid = Math.min(38.54, Math.max(38.3, s.mid + (s.rand() - 0.5) * 0.05));
        return {
          ...s,
          mid,
          next: s.next + 1,
          times: [...s.times.slice(1), stamp(s.next)],
          values: [...s.values.slice(1), column(s.rand, mid)],
          trail: [...s.trail.slice(1), Math.round(mid * 100) / 100],
        };
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [live]);

  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[600px]"}>
      <DepthHeatmap
        title="青禾科技（虚构）· 挂单深度"
        times={state.times}
        prices={PRICES}
        values={state.values}
        trail={state.trail}
        cellHeight={compact ? 9 : 14}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            aria-pressed={live}
            onClick={() => setLive((v) => !v)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            {live ? "暂停推进" : "继续推进"}
          </button>
        </div>
      )}
    </div>
  );
}
