"use client";

import * as React from "react";
import { OrderBook, type OrderBookLevel, type TrendColors } from "./component";

/** 虚构标的「青禾科技」的盘口，确定性生成后定时随机推送 */
function makeRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const TICK = 0.01;
const MID = 38.42;

function side(rand: () => number, dir: 1 | -1, count: number): OrderBookLevel[] {
  return Array.from({ length: count }, (_, i) => ({
    price: Math.round((MID + dir * (i + 1) * TICK) * 100) / 100,
    size: Math.round((200 + rand() * 1800 + i * 160) / 10) * 10,
  }));
}

export function OrderBookDemo({ trend = "red-up", compact = false }: { trend?: TrendColors; compact?: boolean }) {
  const rand = React.useMemo(() => makeRand(19), []);
  const [book, setBook] = React.useState(() => ({ bids: side(rand, -1, 10), asks: side(rand, 1, 10) }));
  const [picked, setPicked] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setBook((b) => {
        const jiggle = (levels: OrderBookLevel[]) =>
          levels.map((l) => (rand() < 0.35 ? { ...l, size: Math.max(10, Math.round((l.size * (0.7 + rand() * 0.6)) / 10) * 10) } : l));
        return { bids: jiggle(b.bids), asks: jiggle(b.asks) };
      });
    }, 1400);
    return () => window.clearInterval(timer);
  }, [rand]);

  return (
    <div className={compact ? "w-full max-w-[280px]" : "w-full max-w-[360px]"}>
      <OrderBook
        title="青禾科技（虚构）· 盘口"
        bids={book.bids}
        asks={book.asks}
        levels={compact ? 5 : 8}
        trend={trend}
        sizeFormatter={(v) => v.toLocaleString("zh-CN")}
        onLevelSelect={(s, l) => setPicked(`${s === "bid" ? "买" : "卖"}价 ${l.price.toFixed(2)}`)}
      />
      {!compact && (
        <p className="mt-2 text-center text-[11px] text-fg-muted" aria-live="polite">
          {picked ? `已填入${picked}` : "点击任一档，把价格填进下单框"}
        </p>
      )}
    </div>
  );
}
