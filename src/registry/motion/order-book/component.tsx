"use client";

import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_PANEL } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

export interface OrderBookLevel {
  price: number;
  size: number;
}

export type OrderSide = "bid" | "ask";
export type TrendColors = "red-up" | "green-up";

export interface OrderBookProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 买盘，顺序不限 */
  bids: OrderBookLevel[];
  /** 卖盘，顺序不限 */
  asks: OrderBookLevel[];
  title?: string;
  /** 每侧显示多少档 */
  levels?: number;
  /** 买卖配色：默认买红卖绿 */
  trend?: TrendColors;
  priceFormatter?: (v: number) => string;
  sizeFormatter?: (v: number) => string;
  /** 点击某一档，比如把价格填进下单框 */
  onLevelSelect?: (side: OrderSide, level: OrderBookLevel) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

interface Row extends OrderBookLevel {
  side: OrderSide;
  cum: number;
  /** 从最优价到这一档的金额合计，用来算均价 */
  notional: number;
}

function accumulate(levels: OrderBookLevel[], side: OrderSide, count: number): Row[] {
  const sorted = [...levels]
    .filter((l) => l.size > 0 && Number.isFinite(l.price))
    .sort((a, b) => (side === "bid" ? b.price - a.price : a.price - b.price))
    .slice(0, count);
  let cum = 0;
  let notional = 0;
  return sorted.map((l) => {
    cum += l.size;
    notional += l.size * l.price;
    return { ...l, side, cum, notional };
  });
}

/**
 * 买卖盘：卖盘在上、买盘在下，最优价靠中间；累计深度条随推送伸缩，悬停一档汇总成交到这一档的数量和均价。
 */
export function OrderBook({
  bids,
  asks,
  title,
  levels = 8,
  trend = "red-up",
  priceFormatter = (v) => v.toFixed(2),
  sizeFormatter = (v) => v.toLocaleString("zh-CN", { maximumFractionDigits: 3 }),
  onLevelSelect,
  sound = true,
  className,
  ...props
}: OrderBookProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const bidColor = trend === "red-up" ? "var(--chart-1)" : "var(--chart-2)";
  const askColor = trend === "red-up" ? "var(--chart-2)" : "var(--chart-1)";

  const bidRows = React.useMemo(() => accumulate(bids, "bid", levels), [bids, levels]);
  const askRowsNear = React.useMemo(() => accumulate(asks, "ask", levels), [asks, levels]);
  // 卖盘显示时最优价在最下面
  const askRows = React.useMemo(() => [...askRowsNear].reverse(), [askRowsNear]);
  const rows = React.useMemo(() => [...askRows, ...bidRows], [askRows, bidRows]);
  const maxCum = Math.max(bidRows[bidRows.length - 1]?.cum ?? 0, askRowsNear[askRowsNear.length - 1]?.cum ?? 0, 1);

  const bestBid = bidRows[0]?.price;
  const bestAsk = askRowsNear[0]?.price;
  const mid = bestBid !== undefined && bestAsk !== undefined ? (bestBid + bestAsk) / 2 : undefined;
  const spread = bestBid !== undefined && bestAsk !== undefined ? bestAsk - bestBid : undefined;
  const bidTotal = bidRows[bidRows.length - 1]?.cum ?? 0;
  const askTotal = askRowsNear[askRowsNear.length - 1]?.cum ?? 0;
  const bidShare = bidTotal + askTotal > 0 ? bidTotal / (bidTotal + askTotal) : 0.5;

  const [hover, setHover] = React.useState<{ side: OrderSide; price: number } | null>(null);
  const [focusIndex, setFocusIndex] = React.useState(askRows.length);
  const rowRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // 记下每一档上一次的数量，变了就闪一下
  const prevSizes = React.useRef(new Map<string, number>());
  const [flashes, setFlashes] = React.useState<Record<string, { dir: 1 | -1; n: number }>>({});
  React.useEffect(() => {
    const next: Record<string, { dir: 1 | -1; n: number }> = {};
    const prev = prevSizes.current;
    const seen = new Map<string, number>();
    for (const r of rows) {
      const key = `${r.side}-${r.price}`;
      seen.set(key, r.size);
      const old = prev.get(key);
      if (old !== undefined && old !== r.size) next[key] = { dir: r.size > old ? 1 : -1, n: Date.now() };
    }
    prevSizes.current = seen;
    if (Object.keys(next).length) setFlashes((f) => ({ ...f, ...next }));
  }, [rows]);

  const hoverRow = hover ? rows.find((r) => r.side === hover.side && r.price === hover.price) : undefined;
  const summary = hoverRow
    ? `${hoverRow.side === "ask" ? "买入至" : "卖出至"} ${priceFormatter(hoverRow.price)}，累计 ${sizeFormatter(hoverRow.cum)}，均价 ${priceFormatter(hoverRow.notional / hoverRow.cum)}`
    : "";

  const inHoverRange = (r: Row) => {
    if (!hoverRow || hoverRow.side !== r.side) return false;
    return r.side === "bid" ? r.price >= hoverRow.price : r.price <= hoverRow.price;
  };

  const moveFocus = (i: number) => {
    const c = Math.max(0, Math.min(rows.length - 1, i));
    setFocusIndex(c);
    rowRefs.current[c]?.focus();
  };

  const renderRow = (r: Row, i: number) => {
    const key = `${r.side}-${r.price}`;
    const color = r.side === "bid" ? bidColor : askColor;
    const flash = flashes[key];
    const lit = inHoverRange(r);
    return (
      <li key={key} className="relative">
        <button
          ref={(el) => {
            rowRefs.current[i] = el;
          }}
          type="button"
          tabIndex={i === Math.min(focusIndex, rows.length - 1) ? 0 : -1}
          aria-label={`${r.side === "bid" ? "买" : "卖"} ${priceFormatter(r.price)}，数量 ${sizeFormatter(r.size)}，累计 ${sizeFormatter(r.cum)}`}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover({ side: r.side, price: r.price })}
          onFocus={() => {
            setFocusIndex(i);
            setHover({ side: r.side, price: r.price });
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") moveFocus(i + 1);
            else if (e.key === "ArrowUp") moveFocus(i - 1);
            else if (e.key === "Home") moveFocus(0);
            else if (e.key === "End") moveFocus(rows.length - 1);
            else if (e.key === "Escape") setHover(null);
            else return;
            e.preventDefault();
          }}
          onClick={() => {
            onLevelSelect?.(r.side, { price: r.price, size: r.size });
            if (sound) playSound("tap", { pitch: r.side === "bid" ? 0.95 : 1.08, volume: 0.18 });
          }}
          className={cn(
            "relative grid h-[22px] w-full grid-cols-3 items-center overflow-hidden rounded-[4px] px-2 font-mono-num text-[11px] outline-none touch-manipulation",
            "focus-visible:ring-2 focus-visible:ring-accent/60",
            lit ? "bg-surface-hover" : ""
          )}
        >
          <motion.span
            aria-hidden="true"
            className="absolute inset-y-[2px] left-0 right-0 rounded-[3px]"
            style={{ backgroundColor: color, originX: 1, opacity: lit ? 0.28 : 0.16 }}
            initial={false}
            animate={{ scaleX: r.cum / maxCum }}
            transition={reduce ? { duration: 0 } : SPRING_PANEL}
          />
          {flash && !reduce && (
            <motion.span
              key={flash.n}
              aria-hidden="true"
              className="absolute inset-0"
              style={{ backgroundColor: flash.dir > 0 ? bidColor : askColor }}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          )}
          <span className="relative text-left font-medium" style={{ color }}>
            {priceFormatter(r.price)}
          </span>
          <span className="relative text-right text-fg">{sizeFormatter(r.size)}</span>
          <span className="relative text-right text-fg-muted">{sizeFormatter(r.cum)}</span>
        </button>
      </li>
    );
  };

  return (
    <div
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-3 text-fg shadow-panel select-none", className)}
      {...props}
    >
      {title && <div className="mb-2 px-1 text-xs font-semibold tracking-tight text-fg">{title}</div>}
      <div className="grid grid-cols-3 px-2 pb-1 text-[10px] text-fg-muted" aria-hidden="true">
        <span>价格</span>
        <span className="text-right">数量</span>
        <span className="text-right">累计</span>
      </div>

      <div {...tapGuard.handlers} onPointerLeave={() => setHover(null)}>
        <ul aria-label="卖盘" className="space-y-px">
          {askRows.map((r, i) => renderRow(r, i))}
        </ul>

        <div className="my-1 flex items-center justify-between rounded-[6px] bg-well/60 px-2 py-1.5 font-mono-num text-[11px]">
          <span className="text-sm font-semibold text-fg">{mid !== undefined ? priceFormatter(mid) : "—"}</span>
          <span className="text-fg-muted">
            价差 <span className="text-fg-secondary">{spread !== undefined ? priceFormatter(spread) : "—"}</span>
            {spread !== undefined && mid ? <span className="ml-1">({((spread / mid) * 100).toFixed(3)}%)</span> : null}
          </span>
        </div>

        <ul aria-label="买盘" className="space-y-px">
          {bidRows.map((r, i) => renderRow(r, askRows.length + i))}
        </ul>
      </div>

      <div className="mt-2.5 px-1">
        <div className="mb-1 flex justify-between font-mono-num text-[10px]">
          <span style={{ color: bidColor }}>买 {(bidShare * 100).toFixed(0)}%</span>
          <span className="min-w-0 truncate px-2 text-fg-muted">{hoverRow ? summary : "悬停一档看累计和均价"}</span>
          <span style={{ color: askColor }}>{((1 - bidShare) * 100).toFixed(0)}% 卖</span>
        </div>
        <div className="relative h-1.5 overflow-hidden rounded-pill" style={{ backgroundColor: askColor, opacity: 0.85 }}>
          <motion.div
            className="absolute inset-y-0 left-0 w-full"
            style={{ backgroundColor: bidColor, originX: 0 }}
            initial={false}
            animate={{ scaleX: bidShare }}
            transition={reduce ? { duration: 0 } : SPRING_PANEL}
          />
        </div>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {summary}
      </div>
    </div>
  );
}
