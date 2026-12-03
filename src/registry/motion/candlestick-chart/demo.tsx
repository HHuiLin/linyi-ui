"use client";

import * as React from "react";
import { CandlestickChart, type Candle, type TrendColors } from "./component";

/** 虚构标的「青禾科技」的日线，确定性生成 */
function makeRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function build(count: number): { candles: Candle[]; rand: () => number } {
  const rand = makeRand(42);
  const start = Date.parse("2026-09-01T00:00:00Z");
  let price = 38.6;
  const candles: Candle[] = [];
  for (let i = 0; i < count; i++) {
    const t = new Date(start + i * 86_400_000);
    const open = price;
    const close = Math.max(5, open * (1 + (rand() - 0.48) * 0.06));
    const high = Math.max(open, close) * (1 + rand() * 0.018);
    const low = Math.min(open, close) * (1 - rand() * 0.018);
    candles.push({
      id: t.toISOString().slice(0, 10),
      label: `${t.getUTCMonth() + 1}/${t.getUTCDate()}`,
      open,
      high,
      low,
      close,
      volume: Math.round(80_000 + rand() * 220_000),
    });
    price = close;
  }
  return { candles, rand };
}

export function CandlestickChartDemo({ trend = "red-up", compact = false }: { trend?: TrendColors; compact?: boolean }) {
  const seed = React.useMemo(() => build(compact ? 24 : 42), [compact]);
  const [candles, setCandles] = React.useState(seed.candles);
  const [live, setLive] = React.useState(!compact);
  const tick = React.useRef(0);

  React.useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      tick.current += 1;
      setCandles((prev) => {
        const last = prev[prev.length - 1];
        if (tick.current % 6 === 0) {
          // 新的一天：追加一根，去掉最早一根
          const t = new Date(Date.parse(`${last.id}T00:00:00Z`) + 86_400_000);
          const open = last.close;
          return [
            ...prev.slice(1),
            {
              id: t.toISOString().slice(0, 10),
              label: `${t.getUTCMonth() + 1}/${t.getUTCDate()}`,
              open,
              high: open,
              low: open,
              close: open,
              volume: 20_000,
            },
          ];
        }
        const close = Math.max(5, last.close * (1 + (seed.rand() - 0.5) * 0.02));
        return [
          ...prev.slice(0, -1),
          {
            ...last,
            close,
            high: Math.max(last.high, close),
            low: Math.min(last.low, close),
            volume: last.volume + Math.round(seed.rand() * 30_000),
          },
        ];
      });
    }, 1200);
    return () => window.clearInterval(timer);
  }, [live, seed]);

  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[620px]"}>
      <CandlestickChart
        title="青禾科技（虚构）· 日线"
        candles={candles}
        trend={trend}
        height={compact ? 150 : 240}
        volumeHeight={compact ? 32 : 56}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            aria-pressed={live}
            onClick={() => setLive((v) => !v)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            {live ? "暂停推送" : "继续推送"}
          </button>
        </div>
      )}
    </div>
  );
}
