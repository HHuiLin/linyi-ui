"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { PredictionMarket, type MarketPoint } from "./component";

function seeded(n: number) {
  const x = Math.sin(n * 7919 + 104729) * 10000;
  return x - Math.floor(x);
}

function series(count: number, end: number, label: (i: number) => string, seed: number): MarketPoint[] {
  let p = end - 0.18;
  const out: MarketPoint[] = [];
  for (let i = 0; i < count; i++) {
    p += (end - p) * 0.12 + (seeded(seed + i) - 0.5) * 0.06;
    out.push({ label: label(i), price: Math.min(0.97, Math.max(0.03, p)) });
  }
  out[out.length - 1] = { label: label(count - 1), price: end };
  return out;
}

const WEEK = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

export interface PredictionMarketDemoProps {
  compact?: boolean;
}

export function PredictionMarketDemo({ compact = false }: PredictionMarketDemoProps) {
  const [price, setPrice] = React.useState(0.62);
  const [tick, setTick] = React.useState(0);

  const history = React.useMemo(
    () => ({
      "1d": series(24, price, (i) => `${String(i).padStart(2, "0")}:00`, 11 + tick),
      "1w": series(28, price, (i) => `${WEEK[Math.floor(i / 4)]} ${String((i % 4) * 6).padStart(2, "0")}:00`, 41 + tick),
      all: series(40, price, (i) => `${9 + Math.floor(i / 14)} 月 ${1 + ((i * 2) % 28)} 日`, 71),
    }),
    [price, tick]
  );

  const bump = () => {
    setTick((t) => t + 1);
    setPrice((p) => {
      const next = p + (seeded(p * 1000) > 0.5 ? 1 : -1) * (0.03 + seeded(p * 77) * 0.05);
      return Math.round(Math.min(0.95, Math.max(0.05, next)) * 100) / 100;
    });
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PredictionMarket
        question="星砂城地铁三号线会在明年六月前通车吗？"
        category="城市"
        closesAt="明年 6 月 30 日"
        price={price}
        history={history}
        volume="$1.28M"
        traders={3412}
        balance={240}
        positions={{ yes: 30, no: 0 }}
        onTrade={() => new Promise((r) => setTimeout(r, 800))}
      />
      {!compact && (
        <button
          type="button"
          onClick={bump}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          <RefreshCw className="size-3.5" aria-hidden />
          模拟一次价格变动
        </button>
      )}
    </div>
  );
}
