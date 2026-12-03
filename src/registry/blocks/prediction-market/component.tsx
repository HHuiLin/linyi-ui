"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, animate, motion, useReducedMotionConfig } from "motion/react";
import { Bookmark, Loader2, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE_PANEL,
  EASE_OUT,
  FADE_REDUCED_IN,
  PRESS_SCALE,
  SPRING_PROGRESS,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  panelRecipe,
  rollRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { useDragGate, useTapGuard } from "@/lib/touch";

export type MarketSide = "yes" | "no";
export type MarketMode = "buy" | "sell";
export type MarketRange = "1d" | "1w" | "all";

export interface MarketPoint {
  /** 读数时显示的时间，例如「11 月 20 日」 */
  label: string;
  /** 「是」的价格，0 到 1 */
  price: number;
}

export interface MarketOrder {
  side: MarketSide;
  mode: MarketMode;
  /** 买入时是金额，卖出时是份数 */
  amount: number;
}

export interface MarketQuote {
  /** 每份价格 */
  price: number;
  /** 买到或卖出的份数 */
  shares: number;
  /** 买入时：结果为真能拿到的金额；卖出时：卖出能拿到的金额 */
  payout: number;
}

export interface PredictionMarketProps {
  /** 市场问题 */
  question: string;
  /** 分类 */
  category?: string;
  /** 截止时间文字 */
  closesAt?: string;
  /** 「是」的当前价格，0 到 1 */
  price: number;
  /** 价格走势，按区间给 */
  history: Partial<Record<MarketRange, MarketPoint[]>>;
  /** 成交额文字，例如「$2.4M」 */
  volume?: string;
  /** 参与人数 */
  traders?: number;
  /** 可用余额 */
  balance?: number;
  /** 已持有的份数 */
  positions?: Partial<Record<MarketSide, number>>;
  /** 快捷金额 */
  quickAmounts?: number[];
  /** 最小买入金额 */
  minTrade?: number;
  /** 是否收藏；不传时由组件自己管 */
  bookmarked?: boolean;
  /** 初始是否收藏 */
  defaultBookmarked?: boolean;
  /** 收藏变化时调用 */
  onBookmarkChange?: (bookmarked: boolean) => void;
  /** 下单；可以是异步的，返回前按钮显示下单中 */
  onTrade?: (order: MarketOrder, quote: MarketQuote) => void | Promise<void>;
  className?: string;
}

const RANGES: { value: MarketRange; label: string }[] = [
  { value: "1d", label: "1 天" },
  { value: "1w", label: "1 周" },
  { value: "all", label: "全部" },
];

const SIDE_LABEL: Record<MarketSide, string> = { yes: "是", no: "否" };
const cents = (p: number) => Math.round(Math.min(0.99, Math.max(0.01, p)) * 100);
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** 数字按位上卷：涨往上卷，跌往下卷 */
function Rolling({ text, direction, reduce, className }: { text: string; direction: 1 | -1; reduce: boolean; className?: string }) {
  const recipe = rollRecipe(reduce, "%", direction);
  return (
    <span aria-hidden className={cn("inline-flex tabular-nums", className)}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={ch} {...recipe} className="inline-block">
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

function useDirection(value: number) {
  const prev = React.useRef(value);
  const [dir, setDir] = React.useState<1 | -1>(1);
  React.useEffect(() => {
    if (value !== prev.current) setDir(value > prev.current ? 1 : -1);
    prev.current = value;
  }, [value]);
  return dir;
}

/* ───────────────────────── 走势 ───────────────────────── */

const W = 320;
const H = 96;

function PriceChart({ points, reduce }: { points: MarketPoint[]; reduce: boolean }) {
  const gradId = React.useId().replace(/:/g, "");
  const [active, setActive] = React.useState<number | null>(null);
  const [said, setSaid] = React.useState("");
  const ref = React.useRef<HTMLDivElement>(null);
  const gate = useDragGate(ref, "x");
  const seriesKey = `${points.length}:${points[0]?.label ?? ""}:${points[points.length - 1]?.price ?? ""}`;
  React.useEffect(() => {
    setActive(null);
  }, [seriesKey]);

  if (points.length === 0) {
    return <div role="group" aria-label="价格走势，左右键逐点读数" className="h-24 rounded-xl" />;
  }

  const xs = points.map((_, i) => (points.length <= 1 ? W / 2 : (i / (points.length - 1)) * W));
  const ys = points.map((p) => H - 6 - p.price * (H - 12));
  const d = points.map((_, i) => `${i ? "L" : "M"} ${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
  const area = `${d} L ${W} ${H} L 0 ${H} Z`;

  const at = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const r = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    return Math.round(r * (points.length - 1));
  };

  const read = (i: number) => {
    setActive(i);
    setSaid(`${points[i].label}，${cents(points[i].price)} 美分`);
  };

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const last = points.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = active == null ? 0 : Math.min(last, active + 1);
    else if (event.key === "ArrowLeft") next = active == null ? last : Math.max(0, active - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Escape") {
      setActive(null);
      return;
    }
    if (next === null) return;
    event.preventDefault();
    read(next);
  };

  const shown = active != null && active >= 0 && active < points.length ? active : null;

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label="价格走势，左右键逐点读数"
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") {
          if (gate.move(e)) read(at(e.clientX));
          return;
        }
        read(at(e.clientX));
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") gate.down(e, (o) => read(at(o.clientX)));
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          gate.up(e);
          setActive(null);
        }
      }}
      onPointerLeave={(e) => e.pointerType !== "touch" && setActive(null)}
      className="relative touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-24 w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <line x1={0} x2={W} y1={H / 2} y2={H / 2} className="stroke-line" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        <motion.path initial={false} animate={{ d: area }} transition={reduce ? { duration: 0 } : SPRING_SMOOTH} fill={`url(#${gradId})`} />
        <motion.path
          initial={false}
          animate={{ d }}
          transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
          fill="none"
          stroke="var(--color-success)"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {shown != null && (
          <>
            <line x1={xs[shown]} x2={xs[shown]} y1={0} y2={H} className="stroke-line-strong" vectorEffect="non-scaling-stroke" />
            <circle cx={xs[shown]} cy={ys[shown]} r={3.5} fill="var(--color-success)" className="stroke-surface" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {shown != null && (
        <div
          aria-hidden
          className="pointer-events-none absolute -top-1 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg shadow-sm"
          style={{ left: `${(xs[shown] / W) * 100}%` }}
        >
          {points[shown].label} · {cents(points[shown].price)}¢
        </div>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  );
}

/* ───────────────────────── 主体 ───────────────────────── */

/**
 * 预测市场卡：问题、概率条和价格走势；点「是」或「否」后下单区从卡里展开，
 * 买入按金额、卖出按份数，预计收益随金额实时算。
 */
export function PredictionMarket({
  question,
  category,
  closesAt,
  price,
  history,
  volume,
  traders,
  balance = 500,
  positions = {},
  quickAmounts = [1, 10, 50],
  minTrade = 1,
  bookmarked: bookmarkedProp,
  defaultBookmarked = false,
  onBookmarkChange,
  onTrade,
  className,
}: PredictionMarketProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const id = React.useId();
  const [innerMark, setInnerMark] = React.useState(defaultBookmarked);
  const bookmarked = bookmarkedProp ?? innerMark;
  const [range, setRange] = React.useState<MarketRange>(() => (history["1w"] ? "1w" : (Object.keys(history)[0] as MarketRange)));
  const [side, setSide] = React.useState<MarketSide | null>(null);
  const [mode, setMode] = React.useState<MarketMode>("buy");
  const [amount, setAmount] = React.useState("");
  const [phase, setPhase] = React.useState<"idle" | "placing" | "done">("idle");
  const [hovered, setHovered] = React.useState<MarketSide | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const yesBtn = React.useRef<HTMLButtonElement>(null);
  const noBtn = React.useRef<HTMLButtonElement>(null);
  const amountRef = React.useRef<HTMLInputElement>(null);
  const shakeRef = React.useRef<HTMLDivElement>(null);
  const tapGuard = useTapGuard();

  const yes = cents(price);
  const no = 100 - yes;
  const dir = useDirection(yes);
  const points = history[range] ?? [];
  const change = points.length > 1 ? cents(price) - cents(points[0].price) : 0;

  /* ---------- 报价 ---------- */

  const sidePrice = side ? (side === "yes" ? yes : no) / 100 : 0;
  const value = Number(amount);
  const held = side ? positions[side] ?? 0 : 0;
  let error: string | null = null;
  if (!amount || !Number.isFinite(value) || value <= 0) error = mode === "buy" ? "输入金额" : "输入份数";
  else if (mode === "buy" && value > balance) error = "余额不足";
  else if (mode === "buy" && value < minTrade) error = `最少 ${money(minTrade)}`;
  else if (mode === "sell" && value > held) error = "持有份数不足";
  const quote: MarketQuote = side
    ? mode === "buy"
      ? { price: sidePrice, shares: value / sidePrice || 0, payout: value / sidePrice || 0 }
      : { price: sidePrice, shares: value || 0, payout: (value || 0) * sidePrice }
    : { price: 0, shares: 0, payout: 0 };
  const payoutText = money(Number.isFinite(quote.payout) ? quote.payout : 0);
  const payoutDir = useDirection(quote.payout);

  const toggleMark = () => {
    const next = !bookmarked;
    if (bookmarkedProp === undefined) setInnerMark(next);
    onBookmarkChange?.(next);
  };

  const openTicket = (s: MarketSide) => {
    if (side === s) {
      closeTicket();
      return;
    }
    setSide(s);
    setPhase("idle");
    requestAnimationFrame(() => amountRef.current?.focus({ preventScroll: true }));
  };

  const closeTicket = React.useCallback(() => {
    setSide((current) => {
      const btn = current === "yes" ? yesBtn.current : current === "no" ? noBtn.current : null;
      if (btn) requestAnimationFrame(() => btn.focus({ preventScroll: true }));
      return null;
    });
    setAmount("");
    setPhase("idle");
  }, []);

  const shake = () => {
    if (reduce || !shakeRef.current) return;
    animate(shakeRef.current, { x: [0, -6, 5, -3, 0] }, { duration: 0.32 });
  };

  const submit = async () => {
    if (!side || phase === "placing") return;
    if (error) {
      shake();
      return;
    }
    setPhase("placing");
    try {
      await onTrade?.({ side, mode, amount: value }, quote);
      setPhase("done");
      setAnnouncement(`已${mode === "buy" ? "买入" : "卖出"} ${SIDE_LABEL[side]}，${quote.shares.toFixed(1)} 份`);
      window.setTimeout(() => closeTicket(), 1100);
    } catch {
      setPhase("idle");
      shake();
    }
  };

  const addQuick = (n: number) => {
    const next = (Number(amount) || 0) + n;
    setAmount(String(Math.round(next * 100) / 100));
  };

  const maxAmount = () => setAmount(String(mode === "buy" ? balance : held));

  const content = panelRecipe(reduce);
  const label = swapTextRecipe(reduce);

  return (
    <article
      aria-labelledby={`${id}-q`}
      data-slot="prediction-market"
      onKeyDown={(e) => {
        if (e.key === "Escape" && side) {
          e.preventDefault();
          closeTicket();
        }
      }}
      className={cn("w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface", className)}
    >
      <motion.div layout={reduce ? false : "size"} transition={SPRING_SMOOTH} className="p-4">
        {/* 头部 */}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-fg-muted">
              {[category, closesAt && `${closesAt}截止`].filter(Boolean).join(" · ")}
            </p>
            <h3 id={`${id}-q`} className="mt-1 text-[15px] font-semibold leading-snug text-fg">
              {question}
            </h3>
          </div>
          <motion.button
            type="button"
            aria-pressed={bookmarked}
            aria-label="收藏"
            onClick={toggleMark}
            whileTap={reduce ? undefined : { scale: 0.9 }}
            className="relative flex size-8 shrink-0 items-center justify-center rounded-full text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <Bookmark className="size-4" aria-hidden />
            <motion.span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center text-accent"
              initial={false}
              animate={{ clipPath: bookmarked ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }}
              transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
            >
              <Bookmark className="size-4 fill-current" />
            </motion.span>
          </motion.button>
        </div>

        {/* 概率 */}
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="flex items-baseline gap-1.5">
            <span className="sr-only">是的概率 {yes}%</span>
            <Rolling text={`${yes}%`} direction={dir} reduce={reduce} className="text-3xl font-semibold text-fg" />
            <span aria-hidden className="text-xs text-fg-muted">概率</span>
          </p>
          {change !== 0 && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-mono text-xs tabular-nums transition-colors",
                change > 0 ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
              )}
            >
              {change > 0 ? "▲" : "▼"} {Math.abs(change)}%
            </span>
          )}
        </div>
        <div aria-hidden className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-danger/25">
          <motion.div className="h-full rounded-full bg-success" initial={false} animate={{ width: `${yes}%` }} transition={reduce ? { duration: 0 } : SPRING_PROGRESS} />
        </div>

        {/* 走势 */}
        <div className="mt-4">
          <PriceChart points={points} reduce={reduce} />
          <div role="tablist" aria-label="走势区间" className="mt-2 flex gap-1">
            <LayoutGroup id={`${id}-range`}>
              {RANGES.filter((r) => history[r.value]).map((r) => (
                <button
                  key={r.value}
                  type="button"
                  role="tab"
                  aria-selected={range === r.value}
                  onClick={() => setRange(r.value)}
                  className={cn(
                    "relative h-7 rounded-full px-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35",
                    range === r.value ? "text-fg" : "text-fg-muted hover:text-fg"
                  )}
                >
                  {range === r.value && (
                    <motion.span layoutId={reduce ? undefined : "pill"} transition={SPRING_SNAPPY} className="absolute inset-0 rounded-full bg-surface-2" />
                  )}
                  <span className="relative">{r.label}</span>
                </button>
              ))}
            </LayoutGroup>
          </div>
        </div>

        {/* 是 / 否 */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["yes", "no"] as const).map((s) => {
            const c = s === "yes" ? yes : no;
            const showAction = hovered === s;
            const selected = side === s;
            return (
              <motion.button
                key={s}
                ref={s === "yes" ? yesBtn : noBtn}
                type="button"
                aria-label={`买入 ${SIDE_LABEL[s]}，${c} 美分`}
                aria-expanded={selected}
                onClick={() => openTicket(s)}
                onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(s)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(s)}
                onBlur={() => setHovered(null)}
                whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
                className={cn(
                  "relative h-11 overflow-hidden rounded-xl text-sm font-semibold outline-none transition-[opacity,background-color] focus-visible:ring-2 focus-visible:ring-accent/35",
                  s === "yes" ? "bg-success-soft text-success hover:bg-success/20" : "bg-danger-soft text-danger hover:bg-danger/20",
                  side && !selected && "opacity-45",
                  selected && (s === "yes" ? "ring-2 ring-success/50" : "ring-2 ring-danger/50")
                )}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {showAction ? (
                    <motion.span key="act" {...rollRecipe(reduce)} className="absolute inset-0 flex items-center justify-center" aria-hidden>
                      买入 {SIDE_LABEL[s]}
                    </motion.span>
                  ) : (
                    <motion.span key="price" {...rollRecipe(reduce, "%", -1)} className="absolute inset-0 flex items-center justify-center gap-1.5" aria-hidden>
                      {SIDE_LABEL[s]}
                      <Rolling text={`${c}¢`} direction={s === "yes" ? dir : (-dir as 1 | -1)} reduce={reduce} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* 下单区 */}
        <AnimatePresence initial={false}>
          {side && (
            <motion.div
              key="ticket"
              initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduce ? { opacity: 1, transition: FADE_REDUCED_IN } : { opacity: 1, height: "auto", transition: SPRING_SMOOTH }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, transition: EASE_LEAVE_PANEL }}
              className="overflow-hidden"
              {...tapGuard.handlers}
            >
              <motion.div {...content} className="mt-4 rounded-xl border border-line bg-surface-2 p-3">
                <div role="tablist" aria-label="买入或卖出" className="flex rounded-full bg-well p-0.5">
                  <LayoutGroup id={`${id}-mode`}>
                    {(["buy", "sell"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={mode === m}
                        onClick={() => {
                          setMode(m);
                          setAmount("");
                        }}
                        className={cn(
                          "relative h-7 flex-1 rounded-full text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/35",
                          mode === m ? "text-fg" : "text-fg-muted"
                        )}
                      >
                        {mode === m && (
                          <motion.span layoutId={reduce ? undefined : "mode"} transition={SPRING_SNAPPY} className="absolute inset-0 rounded-full bg-surface shadow-sm" />
                        )}
                        <span className="relative">
                          {m === "buy" ? "买入" : "卖出"} {SIDE_LABEL[side]}
                        </span>
                      </button>
                    ))}
                  </LayoutGroup>
                </div>

                <div ref={shakeRef} className="mt-3">
                  <div className="flex items-center justify-between text-xs text-fg-muted">
                    <label htmlFor={`${id}-amount`}>{mode === "buy" ? "金额" : "份数"}</label>
                    <span className="tabular-nums">{mode === "buy" ? `余额 ${money(balance)}` : `持有 ${held} 份`}</span>
                  </div>
                  <div
                    className={cn(
                      "mt-1 flex h-11 items-center gap-1 rounded-xl border bg-surface px-3 transition-colors focus-within:ring-2 focus-within:ring-accent/25",
                      error && amount && error !== "输入金额" && error !== "输入份数" ? "border-danger-border" : "border-line"
                    )}
                  >
                    {mode === "buy" && <span className="text-lg text-fg-muted">$</span>}
                    <input
                      ref={amountRef}
                      id={`${id}-amount`}
                      inputMode="decimal"
                      value={amount}
                      onChange={(e) => {
                        const v = e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
                        setAmount(v);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void submit();
                        }
                      }}
                      placeholder="0"
                      className="h-full min-w-0 flex-1 bg-transparent font-mono text-lg tabular-nums text-fg outline-none placeholder:text-fg-muted"
                    />
                    {mode === "sell" && <span className="text-sm text-fg-muted">份</span>}
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mode === "buy" &&
                    quickAmounts.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => addQuick(n)}
                        className="h-7 rounded-full border border-line bg-surface px-2.5 font-mono text-xs text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                      >
                        +{money(n).replace(".00", "")}
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={maxAmount}
                    className="h-7 rounded-full border border-line bg-surface px-2.5 text-xs text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                  >
                    最大
                  </button>
                </div>

                <dl className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between text-fg-muted">
                    <dt>均价</dt>
                    <dd className="font-mono tabular-nums">{Math.round(sidePrice * 100)}¢</dd>
                  </div>
                  <div className="flex justify-between text-fg-muted">
                    <dt>{mode === "buy" ? "可买份数" : "卖出份数"}</dt>
                    <dd className="font-mono tabular-nums">{error && !amount ? "—" : quote.shares.toFixed(1)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between text-fg">
                    <dt>{mode === "buy" ? `结果为「${SIDE_LABEL[side]}」可得` : "卖出可得"}</dt>
                    <dd className="text-sm font-semibold text-success">
                      <span className="sr-only">{payoutText}</span>
                      <Rolling text={payoutText} direction={payoutDir} reduce={reduce} />
                    </dd>
                  </div>
                </dl>

                <motion.button
                  type="button"
                  onClick={() => void submit()}
                  aria-label={phase === "placing" ? "下单中" : phase === "done" ? "已成交" : (error ?? `确认${mode === "buy" ? "买入" : "卖出"} ${SIDE_LABEL[side]}`)}
                  aria-disabled={Boolean(error) || phase !== "idle"}
                  aria-busy={phase === "placing" || undefined}
                  whileTap={reduce || error ? undefined : { scale: PRESS_SCALE }}
                  className={cn(
                    "mt-3 flex h-10 w-full items-center justify-center overflow-hidden rounded-xl text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-1",
                    error ? "bg-well text-fg-muted" : side === "yes" ? "bg-success text-fg-inverse" : "bg-danger text-fg-inverse"
                  )}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={phase === "idle" ? error ?? "ok" : phase} {...label} className="flex items-center gap-1.5">
                      {phase === "placing" ? (
                        <>
                          <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                          下单中
                        </>
                      ) : phase === "done" ? (
                        <>
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden>
                            <motion.path
                              d="M5 12.5l4.2 4.2L19 7"
                              stroke="currentColor"
                              strokeWidth={2.6}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={{ pathLength: reduce ? 1 : 0 }}
                              animate={{ pathLength: 1 }}
                              transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.32 }}
                            />
                          </svg>
                          已成交
                        </>
                      ) : (
                        error ?? `确认${mode === "buy" ? "买入" : "卖出"} ${SIDE_LABEL[side]}`
                      )}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部 */}
        {(volume || traders != null) && (
          <div className="mt-4 flex items-center gap-3 text-xs text-fg-muted">
            {volume && <span>成交额 {volume}</span>}
            {traders != null && (
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5" aria-hidden />
                {traders.toLocaleString("zh-CN")} 人参与
              </span>
            )}
          </div>
        )}
      </motion.div>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </article>
  );
}
