"use client";

import { useState } from "react";
import { NumberTicker } from "./component";

const INITIAL_VALUE = 1284;

export interface NumberTickerDemoProps {
  compact?: boolean;
}

export function NumberTickerDemo({ compact = false }: NumberTickerDemoProps) {
  const [value, setValue] = useState(INITIAL_VALUE);
  const [rate, setRate] = useState(98.4);

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-3">
        <NumberTicker
          value={value}
          className="text-3xl font-semibold tracking-tight text-fg"
        />
        <button
          type="button"
          onClick={() => setValue((v) => v + 137)}
          className="ui-btn ui-btn-default px-3.5 py-1.5 text-xs"
        >
          <span className="font-mono-num">+137</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs space-y-4">
      <div className="rounded-well border border-line bg-surface p-4 flex items-end justify-between">
        <div>
          <div className="text-[11px] text-fg-muted">累计调用次数</div>
          <NumberTicker
            value={value}
            className="mt-1 text-3xl font-semibold tracking-tight text-fg"
          />
        </div>
        <div className="text-right">
          <div className="text-[11px] text-fg-muted">成功率</div>
          <NumberTicker
            value={rate}
            decimals={1}
            suffix="%"
            className="mt-1 text-sm font-semibold text-accent"
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setValue((v) => v + 137);
            setRate((r) => Math.min(99.9, Number((r + 0.3).toFixed(1))));
          }}
          className="ui-btn ui-btn-default px-3.5 py-1.5 text-xs"
        >
          <span className="font-mono-num">+137</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setValue((v) => v + 500);
            setRate((r) => Math.min(99.9, Number((r + 0.5).toFixed(1))));
          }}
          className="ui-btn ui-btn-solid px-3.5 py-1.5 text-xs"
        >
          <span className="font-mono-num">+500</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setValue(INITIAL_VALUE);
            setRate(98.4);
          }}
          className="rounded-pill border border-line bg-surface px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:border-line-strong hover:text-fg cursor-pointer"
        >
          重置
        </button>
      </div>
    </div>
  );
}
