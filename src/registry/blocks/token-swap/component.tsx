"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react";
import { ArrowDownUp, Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  BLUR,
  EASE_LEAVE,
  EASE_LEAVE_PANEL,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE,
  SPRING_PANEL,
  SPRING_SETTLE,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  panelRecipe,
  rollRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { useDragGate, useTapGuard } from "@/lib/touch";

export interface SwapNetwork {
  id: string;
  /** 网络名 */
  name: string;
  /** 色点颜色，取 `--chart-1` 到 `--chart-8` 的序号 */
  tone: number;
}

export interface SwapToken {
  id: string;
  /** 代号 */
  symbol: string;
  /** 全名，参与搜索 */
  name: string;
  /** 所在网络 */
  networkId: string;
  /** 余额，填「最大」并判断是否超额 */
  balance?: number;
  /** 一个单位折合多少（计价货币），用来算汇率和折合金额 */
  price: number;
  /** 放进常用一排 */
  popular?: boolean;
}

export interface SwapQuote {
  from: SwapToken;
  to: SwapToken;
  amountIn: number;
  amountOut: number;
  rate: number;
}

export interface TokenSwapProps {
  networks: SwapNetwork[];
  tokens: SwapToken[];
  /** 初始付出的资产 */
  defaultFromId?: string;
  /** 初始收到的资产 */
  defaultToId?: string;
  /** 计价货币符号 */
  currency?: string;
  /** 报价多少秒自动刷新一次 */
  refreshSeconds?: number;
  /** 手续费率，只作展示 */
  feeRate?: number;
  /** 滑点上限，百分比，只作展示 */
  slippage?: number;
  /** 预计耗时文字，只作展示 */
  eta?: string;
  /** 刷新报价时调用；返回新的单价表可以让报价真正变化 */
  onRefreshQuote?: () => void;
  /** 按下兑换；可以是异步的 */
  onSwap?: (quote: SwapQuote) => void | Promise<void>;
  className?: string;
}

const fmtNum = (n: number, max = 6) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 2 : max }) : "0";

function TokenDot({ token, networks, size = 32 }: { token: SwapToken; networks: SwapNetwork[]; size?: number }) {
  const net = networks.find((n) => n.id === token.networkId);
  const tone = net?.tone ?? 1;
  const compact = size <= 24;
  return (
    <span aria-hidden className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className={cn(
          "flex h-full w-full items-center justify-center rounded-full font-semibold leading-none text-fg-inverse",
          compact ? "text-[9px]" : "text-[11px]"
        )}
        style={{ background: `linear-gradient(135deg, var(--chart-${tone}), var(--chart-${(tone % 8) + 1}))` }}
      >
        {token.symbol.slice(0, 2)}
      </span>
      <span
        className={cn(
          "absolute -bottom-0.5 -right-0.5 rounded-full ring-surface",
          compact ? "size-2 ring-[1.5px]" : "size-3 ring-2"
        )}
        style={{ background: `var(--chart-${tone})` }}
      />
    </span>
  );
}

function Rolling({ text, reduce, className }: { text: string; reduce: boolean; className?: string }) {
  const recipe = rollRecipe(reduce);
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

/** 报价倒计时圈：走完一圈自动刷新；减弱动效时改为数字 */
function CountdownRing({ seconds, cycle, reduce }: { seconds: number; cycle: number; reduce: boolean }) {
  const [left, setLeft] = React.useState(seconds);
  React.useEffect(() => {
    setLeft(seconds);
    const started = Date.now();
    const t = window.setInterval(() => setLeft(Math.max(0, seconds - Math.floor((Date.now() - started) / 1000))), 250);
    return () => window.clearInterval(t);
  }, [seconds, cycle]);
  if (reduce) {
    return (
      <span className="font-mono text-[11px] tabular-nums text-fg-muted">
        <span className="sr-only">，还剩 {left} 秒</span>
        <span aria-hidden>{left}s</span>
      </span>
    );
  }
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 18 18" className="size-[18px] -rotate-90" aria-hidden>
      <circle cx={9} cy={9} r={r} fill="none" className="stroke-line" strokeWidth={2} />
      <motion.circle
        key={cycle}
        cx={9}
        cy={9}
        r={r}
        fill="none"
        className="stroke-accent"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: 0 }}
        animate={{ strokeDashoffset: c }}
        transition={{ duration: seconds, ease: "linear" }}
      />
    </svg>
  );
}

/* ───────────────────────── 资产选择层 ───────────────────────── */

function TokenPicker({
  open,
  side,
  tokens,
  networks,
  selectedId,
  otherId,
  onPick,
  onClose,
}: {
  open: boolean;
  side: "from" | "to";
  tokens: SwapToken[];
  networks: SwapNetwork[];
  selectedId: string;
  otherId: string;
  onPick: (token: SwapToken) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotionConfig() ?? false;
  const [query, setQuery] = React.useState("");
  const [network, setNetwork] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(0);
  const id = React.useId();
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const handleRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const y = useMotionValue(0);
  const gate = useDragGate(handleRef, "y");
  const tapGuard = useTapGuard();
  const drag = React.useRef<{ y: number } | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setNetwork(null);
    setActive(0);
    y.set(0);
    const raf = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [open, y]);

  const q = query.trim().toLowerCase();
  const list = tokens.filter(
    (t) => (!network || t.networkId === network) && (!q || `${t.symbol} ${t.name}`.toLowerCase().includes(q))
  );
  const popular = tokens.filter((t) => t.popular).slice(0, 6);

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.target !== inputRef.current) return;
    if (event.key === "ArrowDown") setActive((i) => Math.min(list.length - 1, i + 1));
    else if (event.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
    else if (event.key === "Enter" && list[active]) onPick(list[active]);
    else return;
    event.preventDefault();
  };

  // 锁焦点
  const onTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !sheetRef.current) return;
    const els = Array.from(sheetRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input, [tabindex='0']"));
    if (!els.length) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const onHandleDown = (event: React.PointerEvent<HTMLDivElement>) => {
    gate.down(event, (origin) => {
      drag.current = { y: origin.clientY };
    });
  };
  const onHandleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!gate.move(event) || !drag.current) return;
    tapGuard.markDragged();
    const dy = Math.max(0, event.clientY - drag.current.y);
    if (!reduce) y.set(dy);
  };
  const onHandleUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const r = gate.up(event);
    const d = drag.current;
    drag.current = null;
    if (!r.dragged || !d) return;
    const dy = event.clientY - d.y;
    if (dy > 90) onClose();
    else animate(y, 0, SPRING_SETTLE);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            aria-hidden
            className="absolute inset-0 z-20 bg-inverse/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
            exit={{ opacity: 0, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE_PANEL }}
            onClick={onClose}
            {...tapGuard.handlers}
          />
          <motion.div
            key="sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            onKeyDown={(e) => {
              onKey(e);
              onTab(e);
            }}
            style={{ y }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, translateY: "100%" }}
            animate={{ opacity: 1, translateY: "0%", transition: reduce ? FADE_REDUCED_IN : SPRING_PANEL }}
            exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : { opacity: 0.6, translateY: "100%", transition: EASE_LEAVE }}
            className="absolute inset-x-0 bottom-0 z-30 flex max-h-[88%] flex-col rounded-t-3xl border-t border-line bg-surface shadow-dialog"
          >
            <div
              ref={handleRef}
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
              className="flex shrink-0 cursor-grab touch-pan-x flex-col items-center px-4 pb-2 pt-2.5 active:cursor-grabbing"
            >
              <span aria-hidden className="h-1 w-9 rounded-full bg-line-strong" />
              <div className="mt-2 flex w-full items-center">
                <h3 id={`${id}-title`} className="flex-1 text-sm font-medium text-fg">
                  选择{side === "from" ? "付出" : "收到"}的资产
                </h3>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={onClose}
                  className="flex size-7 items-center justify-center rounded-full text-fg-muted outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            </div>

            <div className="shrink-0 px-4">
              <label className="relative block">
                <span className="sr-only">搜索资产</span>
                <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${id}-list`}
                  aria-activedescendant={list[active] ? `${id}-opt-${list[active].id}` : undefined}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  placeholder="名称或代号"
                  className="h-10 w-full rounded-xl border border-line bg-well pl-9 pr-3 text-sm text-fg outline-none placeholder:text-fg-muted focus-visible:border-accent-border focus-visible:ring-2 focus-visible:ring-accent/20"
                />
              </label>
              <div role="group" aria-label="按网络筛选" className="mt-2 flex flex-wrap gap-1.5">
                {networks.map((n) => {
                  const on = network === n.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setNetwork(on ? null : n.id);
                        setActive(0);
                      }}
                      className={cn(
                        "inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35",
                        on ? "border-accent-border bg-accent-soft text-accent" : "border-line text-fg-secondary hover:bg-surface-hover"
                      )}
                    >
                      <span aria-hidden className="size-2 rounded-full" style={{ background: `var(--chart-${n.tone})` }} />
                      {n.name}
                    </button>
                  );
                })}
              </div>
              {!q && !network && popular.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] text-fg-muted">常用</p>
                  <div className="flex flex-wrap gap-1.5">
                    {popular.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onPick(t)}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35",
                          t.id === selectedId ? "border-accent-border bg-accent-soft text-accent" : "border-line text-fg hover:bg-surface-hover"
                        )}
                      >
                        <TokenDot token={t} networks={networks} size={22} />
                        {t.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <ul id={`${id}-list`} role="listbox" aria-label="资产列表" className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((t, i) => {
                  const net = networks.find((n) => n.id === t.networkId);
                  return (
                    <motion.li
                      key={t.id}
                      id={`${id}-opt-${t.id}`}
                      role="option"
                      aria-selected={t.id === selectedId}
                      layout={reduce ? false : "position"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: EASE_LEAVE_PANEL }}
                      transition={SPRING_SNAPPY}
                      onPointerMove={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onPick(t)}
                      className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2", i === active && "bg-surface-hover")}
                    >
                      <TokenDot token={t} networks={networks} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-sm text-fg">
                          {t.symbol}
                          {t.id === otherId && <span className="rounded-full bg-surface-2 px-1.5 text-[10px] text-fg-muted">已选</span>}
                        </span>
                        <span className="block truncate text-xs text-fg-muted">
                          {t.name} · {net?.name}
                        </span>
                      </span>
                      {t.balance != null && <span className="font-mono text-xs tabular-nums text-fg-secondary">{fmtNum(t.balance, 4)}</span>}
                      {t.id === selectedId && <Check className="size-4 text-accent" aria-hidden />}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {list.length === 0 && <li className="py-8 text-center text-sm text-fg-muted">没有找到这个资产</li>}
            </ul>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────────────────────── 主体 ───────────────────────── */

/**
 * 资产兑换面板：上面填付出多少，下面显示能换到多少，中间按钮对调，下面一行报价按倒计时自动刷新。
 * 资产选择是从面板底部升起的弹层，可以下拉关闭。
 */
export function TokenSwap({
  networks,
  tokens,
  defaultFromId,
  defaultToId,
  currency = "¥",
  refreshSeconds = 12,
  feeRate = 0.003,
  slippage = 0.5,
  eta = "约 30 秒",
  onRefreshQuote,
  onSwap,
  className,
}: TokenSwapProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const id = React.useId();
  const [fromId, setFromId] = React.useState(defaultFromId ?? tokens[0]?.id);
  const [toId, setToId] = React.useState(defaultToId ?? tokens[1]?.id);
  const [amount, setAmount] = React.useState("");
  const [picker, setPicker] = React.useState<"from" | "to" | null>(null);
  const [details, setDetails] = React.useState(false);
  const [phase, setPhase] = React.useState<"idle" | "swapping" | "done">("idle");
  const [flips, setFlips] = React.useState(0);
  const [cycle, setCycle] = React.useState(0);
  const [refreshing, setRefreshing] = React.useState(false);
  const [quoteSaid, setQuoteSaid] = React.useState("");
  const fromBtn = React.useRef<HTMLButtonElement>(null);
  const toBtn = React.useRef<HTMLButtonElement>(null);
  const shakeRef = React.useRef<HTMLDivElement>(null);

  const from = tokens.find((t) => t.id === fromId) ?? tokens[0];
  const to = tokens.find((t) => t.id === toId) ?? tokens[1];
  const net = (t: SwapToken) => networks.find((n) => n.id === t.networkId);

  const value = Number(amount) || 0;
  const rate = from && to ? from.price / to.price : 0;
  const out = value * rate * (1 - feeRate);
  const over = from?.balance != null && value > from.balance;

  // 报价倒计时：走完一圈刷新一次。回调用 ref 拿，避免调用方每次渲染新建函数就把倒计时清掉
  const refreshRef = React.useRef(onRefreshQuote);
  refreshRef.current = onRefreshQuote;
  React.useEffect(() => {
    let fade = 0;
    const t = window.setTimeout(() => {
      setRefreshing(true);
      refreshRef.current?.();
      fade = window.setTimeout(() => {
        setRefreshing(false);
        setCycle((c) => c + 1);
      }, 380);
    }, refreshSeconds * 1000);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(fade);
    };
  }, [cycle, refreshSeconds]);

  // 报价真正变化时才播报，用资产全名
  const rateText = `1 ${from?.symbol} ≈ ${fmtNum(rate, 4)} ${to?.symbol}`;
  const spokenRate = from && to ? `1 ${from.name}约等于 ${fmtNum(rate, 4)} ${to.name}` : "";
  const lastRate = React.useRef(rateText);
  React.useEffect(() => {
    if (lastRate.current === rateText) return;
    lastRate.current = rateText;
    const t = window.setTimeout(() => setQuoteSaid(spokenRate), 300);
    return () => window.clearTimeout(t);
  }, [rateText, spokenRate]);

  const flip = () => {
    setFromId(toId);
    setToId(fromId);
    if (amount && out > 0) setAmount(String(Number(out.toFixed(6))));
    setFlips((f) => f + 1);
  };

  const pick = (token: SwapToken) => {
    const side = picker;
    setPicker(null);
    if (!side) return;
    if (side === "from") {
      if (token.id === toId) setToId(fromId);
      setFromId(token.id);
      requestAnimationFrame(() => fromBtn.current?.focus({ preventScroll: true }));
    } else {
      if (token.id === fromId) setFromId(toId);
      setToId(token.id);
      requestAnimationFrame(() => toBtn.current?.focus({ preventScroll: true }));
    }
  };

  const closePicker = () => {
    const side = picker;
    setPicker(null);
    requestAnimationFrame(() => (side === "to" ? toBtn : fromBtn).current?.focus({ preventScroll: true }));
  };

  React.useEffect(() => {
    if (!over || reduce || !shakeRef.current) return;
    const c = animate(shakeRef.current, { x: [0, -5, 4, -2, 0] }, { duration: 0.3 });
    return () => c.stop();
  }, [over, reduce]);

  const label = !value ? "输入金额" : over ? `${from.symbol} 余额不足` : phase === "swapping" ? "兑换中" : phase === "done" ? "已提交" : "兑换";
  const disabled = !value || over || phase !== "idle";

  const submit = async () => {
    if (disabled) return;
    setPhase("swapping");
    try {
      await onSwap?.({ from, to, amountIn: value, amountOut: out, rate });
      setPhase("done");
      window.setTimeout(() => {
        setPhase("idle");
        setAmount("");
      }, 1400);
    } catch {
      setPhase("idle");
    }
  };

  const swapLabel = swapTextRecipe(reduce);
  const detailRecipe = panelRecipe(reduce);
  const outText = value ? fmtNum(out) : "0";

  const tokenButton = (side: "from" | "to", token: SwapToken, ref: React.RefObject<HTMLButtonElement | null>) => (
    <motion.button
      ref={ref}
      layoutId={reduce ? undefined : `${id}-token-${token.id}`}
      transition={SPRING_SMOOTH}
      type="button"
      aria-haspopup="dialog"
      aria-label={`${side === "from" ? "付出" : "收到"}的资产：${token.symbol}，${net(token)?.name}，点按更换`}
      onClick={() => setPicker(side)}
      whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
      className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35"
    >
      <TokenDot token={token} networks={networks} />
      <span className="text-left">
        <span className="block text-sm font-semibold leading-4 text-fg">{token.symbol}</span>
        <span className="block text-[10px] leading-3 text-fg-muted">{net(token)?.name}</span>
      </span>
      <ChevronDown className="size-3.5 text-fg-muted" aria-hidden />
    </motion.button>
  );

  return (
    <div data-slot="token-swap" className={cn("relative w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-surface p-3", className)}>
      <div className="flex items-center justify-between px-1.5 pb-2.5 pt-1">
        <h3 className="text-sm font-medium text-fg">兑换</h3>
        <span className="text-xs text-fg-muted">滑点上限 {slippage}%</span>
      </div>

      <LayoutGroup id={id}>
        {/* 付出 */}
        <div ref={shakeRef} className="rounded-2xl bg-surface-2 p-3.5">
          <div className="flex items-center justify-between text-xs text-fg-muted">
            <label htmlFor={`${id}-in`}>付出</label>
            {from?.balance != null && (
              <span className={cn("tabular-nums transition-colors", over && "text-danger")}>
                余额 {fmtNum(from.balance, 4)}
                <button
                  type="button"
                  onClick={() => setAmount(String(from.balance))}
                  className="ml-1.5 rounded px-1 font-medium text-accent outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent/35"
                >
                  最大
                </button>
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id={`${id}-in`}
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              aria-invalid={over || undefined}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"))}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = Math.max(0, value + (e.key === "ArrowUp" ? 1 : -1));
                  setAmount(next ? String(next) : "");
                } else if (e.key === "Enter") void submit();
              }}
              placeholder="0"
              className="min-w-0 flex-1 bg-transparent font-mono text-[28px] font-medium tabular-nums text-fg outline-none placeholder:text-fg-muted"
            />
            {from && tokenButton("from", from, fromBtn)}
          </div>
          <p className="mt-1 font-mono text-xs tabular-nums text-fg-muted">
            ≈ {currency}
            {fmtNum(value * (from?.price ?? 0), 2)}
          </p>
        </div>

        {/* 对调 */}
        <div className="relative z-10 -my-3 flex justify-center">
          <motion.button
            type="button"
            aria-label="对调付出和收到"
            onClick={flip}
            animate={{ rotate: reduce ? 0 : flips * 180 }}
            transition={SPRING_SNAPPY}
            whileTap={reduce ? undefined : { scale: 0.9 }}
            className="flex size-10 items-center justify-center rounded-xl border-4 border-surface bg-surface-2 text-fg-secondary outline-none transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <ArrowDownUp className="size-4" aria-hidden />
          </motion.button>
        </div>

        {/* 收到 */}
        <div className="rounded-2xl bg-surface-2 p-3.5">
          <p className="text-xs text-fg-muted" id={`${id}-out-label`}>
            收到
          </p>
          <div className="mt-2 flex items-center gap-2">
            <p aria-labelledby={`${id}-out-label`} className="min-w-0 flex-1 truncate font-mono text-[28px] font-medium tabular-nums text-fg">
              <span className="sr-only">{outText}</span>
              <motion.span
                className="inline-flex"
                animate={{ filter: refreshing && !reduce ? `blur(${BLUR.word}px)` : "blur(0px)", opacity: refreshing ? 0.6 : 1 }}
                transition={EASE_OUT}
              >
                <Rolling text={outText} reduce={reduce} className={cn(!value && "text-fg-muted")} />
              </motion.span>
            </p>
            {to && tokenButton("to", to, toBtn)}
          </div>
          <p className="mt-1 font-mono text-xs tabular-nums text-fg-muted">
            ≈ {currency}
            {fmtNum(out * (to?.price ?? 0), 2)}
          </p>
        </div>
      </LayoutGroup>

      {/* 报价 */}
      <div className="mt-2.5 rounded-2xl border border-line px-3.5 py-2.5">
        <button
          type="button"
          aria-expanded={details}
          aria-controls={`${id}-details`}
          onClick={() => setDetails(!details)}
          className="flex w-full items-center gap-2 rounded text-left text-xs text-fg-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          <motion.span
            className="min-w-0 flex-1 truncate font-mono tabular-nums"
            animate={{ filter: refreshing && !reduce ? `blur(${BLUR.word}px)` : "blur(0px)" }}
            transition={EASE_OUT}
          >
            {rateText}
          </motion.span>
          <span className="flex items-center gap-1.5 text-fg-muted">
            <CountdownRing seconds={refreshSeconds} cycle={cycle} reduce={reduce} />
            <motion.span animate={{ rotate: details ? 180 : 0 }} transition={reduce ? { duration: 0 } : SPRING_SNAPPY} className="flex">
              <ChevronDown className="size-3.5" aria-hidden />
            </motion.span>
          </span>
        </button>
        <AnimatePresence initial={false}>
          {details && (
            <motion.div
              id={`${id}-details`}
              initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1, transition: SPRING_SMOOTH }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, transition: EASE_LEAVE_PANEL }}
              className="overflow-hidden"
            >
              <motion.dl {...detailRecipe} className="space-y-1 pt-2 text-xs text-fg-muted">
                <div className="flex justify-between">
                  <dt>手续费</dt>
                  <dd className="font-mono tabular-nums">
                    {(feeRate * 100).toFixed(2)}% · {fmtNum(value * feeRate, 6)} {from?.symbol}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>最少收到</dt>
                  <dd className="font-mono tabular-nums">
                    {fmtNum(out * (1 - slippage / 100))} {to?.symbol}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>预计耗时</dt>
                  <dd>{eta}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>路线</dt>
                  <dd>
                    {net(from)?.name} → {net(to)?.name}
                  </dd>
                </div>
              </motion.dl>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 主按钮 */}
      <motion.button
        type="button"
        onClick={() => void submit()}
        aria-label={label}
        aria-disabled={disabled}
        aria-busy={phase === "swapping" || undefined}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE }}
        className={cn(
          "mt-3 flex h-12 w-full items-center justify-center overflow-hidden rounded-2xl text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-1",
          over ? "bg-danger-soft text-danger" : !value ? "bg-well text-fg-muted" : "bg-accent text-accent-fg hover:bg-accent-hover"
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={label} {...swapLabel} className="flex items-center gap-1.5">
            {phase === "swapping" && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
            {phase === "done" && (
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
            )}
            {label}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <span role="status" aria-live="polite" className="sr-only">
        {quoteSaid}
      </span>

      <TokenPicker
        open={picker !== null}
        side={picker ?? "from"}
        tokens={tokens}
        networks={networks}
        selectedId={picker === "to" ? toId : fromId}
        otherId={picker === "to" ? fromId : toId}
        onPick={pick}
        onClose={closePicker}
      />
    </div>
  );
}
