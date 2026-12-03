"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE_PANEL,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE,
  PRESS_SCALE_SMALL,
  SPRING_MORPH,
  SPRING_SNAPPY,
  panelRecipe,
  rollRecipe,
  staggerDelay,
  swapIconRecipe,
} from "@/lib/motion";
import { useTapGuard } from "@/lib/touch";

export interface WalletAccount {
  id: string;
  /** 账户名 */
  name: string;
  /** 完整地址，菜单里缩短显示，复制时复制全文 */
  address: string;
  /** 自定义头像；不传时按编号生成几何图案 */
  avatar?: React.ReactNode;
}

export interface WalletAsset {
  id: string;
  /** 资产名 */
  name: string;
  /** 代号 */
  symbol: string;
  /** 持有数量 */
  amount: number;
  /** 折合金额 */
  value: number;
  /** 24 小时涨跌，百分比 */
  change24h?: number;
  /** 图标颜色，取 `--chart-1` 到 `--chart-8` 的序号 */
  tone?: number;
}

export interface WalletCardProps {
  /** 切换菜单里的账户 */
  accounts: WalletAccount[];
  /** 当前账户；不传时由组件自己管 */
  accountId?: string;
  /** 初始账户，默认第一个 */
  defaultAccountId?: string;
  /** 选了账户后调用 */
  onAccountChange?: (id: string) => void;
  /** 总余额 */
  balance: number;
  /** 涨跌金额 */
  change?: number;
  /** 涨跌百分比 */
  changePercent?: number;
  /** 当前账户的资产 */
  assets?: WalletAsset[];
  /** 货币符号 */
  currency?: string;
  /** 小数位 */
  decimals?: number;
  /** 一开始就隐藏余额 */
  defaultBalanceHidden?: boolean;
  onSend?: () => void;
  onReceive?: () => void;
  onSwap?: () => void;
  onBuy?: () => void;
  /** 搜索面板里的最近搜索 */
  searchRecent?: string[];
  /** 搜索文字变化时调用；资产列表会按它筛选 */
  onSearchChange?: (value: string) => void;
  /** 未读通知数，大于 0 时铃铛带圆点 */
  unread?: number;
  /** 按下铃铛 */
  onNotifications?: () => void;
  className?: string;
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 按编号生成的几何头像 */
function GeneratedAvatar({ seed, size = 28 }: { seed: string; size?: number }) {
  const h = hash(seed);
  const a = (h % 8) + 1;
  const b = ((a + ((h >>> 3) % 7)) % 8) + 1;
  const angle = (h >>> 6) % 360;
  return (
    <span
      aria-hidden
      className="relative block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, background: `conic-gradient(from ${angle}deg, var(--chart-${a}), var(--chart-${b}), var(--chart-${a}))` }}
    >
      <span className="absolute inset-[30%] rounded-full bg-surface/40" />
    </span>
  );
}

const shortAddress = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

/** 逐字级联：旧字往上走、新字从下面来，按位错开 */
function Cascade({ text, reduce, className }: { text: string; reduce: boolean; className?: string }) {
  const chars = Array.from(text);
  const recipe = rollRecipe(reduce);
  return (
    <span aria-hidden className={cn("inline-flex tabular-nums", className)}>
      {chars.map((ch, i) => (
        <span key={i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              initial={recipe.initial}
              animate={{ ...recipe.animate, transition: { ...(recipe.animate.transition as object), delay: reduce ? 0 : staggerDelay(i, chars.length, 0.03, 0.3) } }}
              exit={recipe.exit}
              className="inline-block"
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

function CopyButton({ text, label, onCopied }: { text: string; label: string; onCopied?: () => void }) {
  const reduce = useReducedMotionConfig() ?? false;
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1200);
    return () => window.clearTimeout(t);
  }, [done]);
  const icon = swapIconRecipe(reduce);
  return (
    <button
      type="button"
      aria-label={done ? "地址已复制" : label}
      onClick={async (e) => {
        e.stopPropagation();
        try {
          await navigator.clipboard?.writeText(text);
        } catch {
          /* 剪贴板不可用时只给视觉反馈 */
        }
        setDone(true);
        onCopied?.();
      }}
      className="flex size-7 shrink-0 items-center justify-center rounded-full text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={done ? "ok" : "copy"} {...icon} className="flex">
          {done ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

type PanelKind = "account" | "search" | null;

/**
 * 钱包资产卡：当前账户、总余额、涨跌、四个主要操作和资产列表。
 * 账户切换和搜索都从各自的按钮长成面板，同一时间只开一个。
 */
export function WalletCard({
  accounts,
  accountId: accountProp,
  defaultAccountId,
  onAccountChange,
  balance,
  change,
  changePercent,
  assets = [],
  currency = "¥",
  decimals = 2,
  defaultBalanceHidden = false,
  onSend,
  onReceive,
  onSwap,
  onBuy,
  searchRecent = [],
  onSearchChange,
  unread = 0,
  onNotifications,
  className,
}: WalletCardProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const id = React.useId();
  const [innerAccount, setInnerAccount] = React.useState(defaultAccountId ?? accounts[0]?.id);
  const accountId = accountProp ?? innerAccount;
  const account = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const [hidden, setHidden] = React.useState(defaultBalanceHidden);
  const [panel, setPanel] = React.useState<PanelKind>(null);
  const [query, setQuery] = React.useState("");
  const [activeAccount, setActiveAccount] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const accountBtn = React.useRef<HTMLButtonElement>(null);
  const searchBtn = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const searchInput = React.useRef<HTMLInputElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const tapGuard = useTapGuard();

  const fmt = React.useCallback(
    (n: number) => `${currency}${n.toLocaleString("zh-CN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`,
    [currency, decimals]
  );

  const closePanel = React.useCallback((focusBack = true) => {
    setPanel((current) => {
      if (focusBack && current) {
        const btn = current === "account" ? accountBtn.current : searchBtn.current;
        requestAnimationFrame(() => btn?.focus({ preventScroll: true }));
      }
      return null;
    });
  }, []);

  const openPanel = (kind: Exclude<PanelKind, null>) => {
    if (panel === kind) {
      closePanel();
      return;
    }
    setPanel(kind);
    if (kind === "account") {
      setActiveAccount(Math.max(0, accounts.findIndex((a) => a.id === account?.id)));
      requestAnimationFrame(() => listRef.current?.focus({ preventScroll: true }));
    } else {
      requestAnimationFrame(() => searchInput.current?.focus({ preventScroll: true }));
    }
  };

  // 点面板外关闭
  React.useEffect(() => {
    if (!panel) return;
    const onDown = (event: PointerEvent) => {
      const t = event.target as Node;
      if (panelRef.current?.contains(t) || accountBtn.current?.contains(t) || searchBtn.current?.contains(t)) return;
      closePanel(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [panel, closePanel]);

  const pickAccount = (next: WalletAccount) => {
    if (accountProp === undefined) setInnerAccount(next.id);
    onAccountChange?.(next.id);
    setQuery("");
    onSearchChange?.("");
    closePanel();
  };

  const setSearch = (value: string) => {
    setQuery(value);
    onSearchChange?.(value);
  };

  const onListKey = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const n = accounts.length;
    if (event.key === "ArrowDown") setActiveAccount((i) => (i + 1) % n);
    else if (event.key === "ArrowUp") setActiveAccount((i) => (i - 1 + n) % n);
    else if (event.key === "Home") setActiveAccount(0);
    else if (event.key === "End") setActiveAccount(n - 1);
    else if (event.key === "Enter" || event.key === " ") pickAccount(accounts[activeAccount]);
    else return;
    event.preventDefault();
  };

  const toggleHidden = () => {
    const next = !hidden;
    setHidden(next);
    setAnnouncement(next ? "余额已隐藏" : "余额已显示");
  };

  const q = query.trim().toLowerCase();
  const shownAssets = q ? assets.filter((a) => `${a.name} ${a.symbol}`.toLowerCase().includes(q)) : assets;
  const balanceText = hidden ? "••••••" : fmt(balance);
  const up = (change ?? changePercent ?? 0) >= 0;
  const morph = reduce ? FADE_REDUCED_IN : SPRING_MORPH;
  const content = panelRecipe(reduce);
  const icon = swapIconRecipe(reduce);

  const actions = [
    { key: "send", label: "发送", Icon: ArrowUpRight, on: onSend },
    { key: "receive", label: "收款", Icon: ArrowDownLeft, on: onReceive },
    { key: "swap", label: "兑换", Icon: ArrowLeftRight, on: onSwap },
    { key: "buy", label: "买入", Icon: Plus, on: onBuy },
  ];

  return (
    <div
      ref={rootRef}
      data-slot="wallet-card"
      onKeyDown={(e) => {
        if (e.key === "Escape" && panel) {
          e.preventDefault();
          closePanel();
        }
      }}
      className={cn("relative w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-surface p-4", className)}
    >
      <LayoutGroup id={id}>
        {/* 顶栏 */}
        <div className="flex items-center gap-1.5">
          <motion.button
            ref={accountBtn}
            type="button"
            layoutId={reduce ? undefined : `${id}-account`}
            transition={morph}
            aria-haspopup="listbox"
            aria-expanded={panel === "account"}
            tabIndex={panel === "account" ? -1 : 0}
            aria-label={`当前账户：${account?.name}，切换账户`}
            onClick={() => openPanel("account")}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
            style={{ borderRadius: 999 }}
            className={cn(
              "flex h-10 min-w-0 items-center gap-2 bg-surface-2 py-1 pl-1 pr-2.5 outline-none transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35",
              panel === "account" && "invisible"
            )}
          >
            {account?.avatar ?? <GeneratedAvatar seed={account?.id ?? "x"} />}
            <span className="min-w-0 text-left">
              <span className="block truncate text-sm font-medium leading-4 text-fg">{account?.name}</span>
              <span className="block truncate font-mono text-[11px] leading-4 text-fg-muted">{shortAddress(account?.address ?? "")}</span>
            </span>
            <ChevronDown className="size-3.5 shrink-0 text-fg-muted" aria-hidden />
          </motion.button>

          <span className="flex-1" />

          <motion.button
            ref={searchBtn}
            type="button"
            layoutId={reduce ? undefined : `${id}-search`}
            transition={morph}
            aria-expanded={panel === "search"}
            tabIndex={panel === "search" ? -1 : 0}
            aria-label="搜索资产"
            onClick={() => openPanel("search")}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
            style={{ borderRadius: 999 }}
            className={cn(
              "flex size-10 items-center justify-center bg-surface-2 text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35",
              panel === "search" && "invisible"
            )}
          >
            <Search className="size-4" aria-hidden />
          </motion.button>
          <motion.button
            type="button"
            aria-label={unread > 0 ? `通知，有 ${unread} 条未读` : "通知"}
            onClick={onNotifications}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
            className="relative flex size-10 items-center justify-center rounded-full bg-surface-2 text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <Bell className="size-4" aria-hidden />
            <AnimatePresence>
              {unread > 0 && (
                <motion.span
                  aria-hidden
                  initial={{ scale: 0 }}
                  animate={reduce ? { scale: 1 } : { scale: [1, 1.25, 1], transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } }}
                  exit={{ scale: 0 }}
                  transition={SPRING_SNAPPY}
                  className="absolute right-2.5 top-2.5 size-2 rounded-full bg-danger ring-2 ring-surface-2"
                />
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* 面板 */}
        <AnimatePresence>
          {panel && (
            <motion.div
              key={panel}
              ref={panelRef}
              layoutId={reduce ? undefined : `${id}-${panel}`}
              transition={morph}
              initial={reduce ? { opacity: 0 } : undefined}
              animate={reduce ? { opacity: 1 } : undefined}
              exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : undefined}
              style={{ borderRadius: 20 }}
              {...tapGuard.handlers}
              className="absolute inset-x-3 top-3 z-20 overflow-hidden border border-line bg-surface shadow-popover"
            >
              {panel === "account" ? (
                <motion.div {...content} className="p-1.5">
                  <p id={`${id}-acc-label`} className="px-2.5 pb-1 pt-1.5 text-[11px] text-fg-muted">
                    切换账户
                  </p>
                  <ul
                    ref={listRef}
                    role="listbox"
                    tabIndex={-1}
                    aria-labelledby={`${id}-acc-label`}
                    aria-activedescendant={`${id}-acc-${activeAccount}`}
                    onKeyDown={onListKey}
                    className="outline-none"
                  >
                    {accounts.map((a, i) => (
                      <li key={a.id} role="presentation" className="flex items-center gap-1 pr-1">
                        <div
                          id={`${id}-acc-${i}`}
                          role="option"
                          aria-selected={a.id === account?.id}
                          onPointerMove={() => setActiveAccount(i)}
                          onClick={() => pickAccount(a)}
                          className={cn(
                            "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2",
                            i === activeAccount && "bg-surface-hover"
                          )}
                        >
                          {a.avatar ?? <GeneratedAvatar seed={a.id} size={30} />}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-fg">{a.name}</span>
                            <span className="block truncate font-mono text-[11px] text-fg-muted">{shortAddress(a.address)}</span>
                          </span>
                          {a.id === account?.id && <Check className="size-4 shrink-0 text-accent" aria-hidden />}
                        </div>
                        <CopyButton text={a.address} label={`复制${a.name}的地址`} onCopied={() => setAnnouncement("地址已复制")} />
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ) : (
                <motion.div {...content}>
                  <div className="flex h-12 items-center gap-2 border-b border-line px-3.5">
                    <Search className="size-4 text-fg-muted" aria-hidden />
                    <input
                      ref={searchInput}
                      type="search"
                      aria-label="搜索资产"
                      placeholder="按名称或代号搜索"
                      value={query}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          closePanel();
                        }
                      }}
                      className="h-full min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-muted [&::-webkit-search-cancel-button]:hidden"
                    />
                    <button
                      type="button"
                      aria-label="关闭搜索"
                      onClick={() => closePanel()}
                      className="flex size-7 items-center justify-center rounded-full text-fg-muted outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                  {searchRecent.length > 0 && (
                    <div className="p-1.5">
                      <p className="px-2.5 pb-1 pt-1 text-[11px] text-fg-muted">最近搜索</p>
                      {searchRecent.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setSearch(term);
                            closePanel();
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-sm text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:bg-surface-hover"
                        >
                          <Clock3 className="size-3.5 text-fg-muted" aria-hidden />
                          {term}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      {/* 余额 */}
      <div className="mt-5">
        <div className="flex items-center gap-1.5 text-xs text-fg-muted">
          总资产
          <button
            type="button"
            aria-pressed={hidden}
            aria-label={hidden ? "显示余额" : "隐藏余额"}
            onClick={toggleHidden}
            className="flex size-6 items-center justify-center rounded-full outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={hidden ? "off" : "on"} {...icon} className="flex">
                {hidden ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        <p className="mt-1">
          <span className="sr-only">{hidden ? "余额已隐藏" : `总资产 ${fmt(balance)}`}</span>
          <Cascade text={balanceText} reduce={reduce} className="text-[34px] font-semibold leading-tight tracking-tight text-fg" />
        </p>
        {(change != null || changePercent != null) && (
          <span
            className={cn(
              "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-xs tabular-nums transition-colors duration-300",
              up ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
            )}
          >
            <span aria-hidden className="inline-flex items-center gap-1">
              {up ? "▲" : "▼"}
              {change != null &&
                (hidden ? (
                  <span>••••</span>
                ) : (
                  <Cascade text={fmt(Math.abs(change))} reduce={reduce} />
                ))}
              {changePercent != null &&
                (hidden ? (
                  <span>(••••)</span>
                ) : (
                  <span className="inline-flex">
                    (<Cascade text={`${Math.abs(changePercent).toFixed(2)}%`} reduce={reduce} />)
                  </span>
                ))}
            </span>
            <span className="sr-only">
              {hidden
                ? "涨跌已隐藏"
                : `${up ? "今日上涨" : "今日下跌"}${change != null ? ` ${fmt(Math.abs(change))}` : ""}${changePercent != null ? ` ${Math.abs(changePercent).toFixed(2)}%` : ""}`}
            </span>
          </span>
        )}
      </div>

      {/* 操作 */}
      <div className="mt-5 grid grid-cols-4 gap-2">
        {actions.map(({ key, label, Icon, on }) => (
          <motion.button
            key={key}
            type="button"
            onClick={on}
            whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-surface-2 py-2.5 text-xs text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-accent text-accent-fg">
              <Icon className="size-4" aria-hidden />
            </span>
            {label}
          </motion.button>
        ))}
      </div>

      {/* 资产 */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs text-fg-muted">
          <span>资产</span>
          {q && (
            <button type="button" onClick={() => setSearch("")} className="rounded text-accent outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent/35">
              清除筛选「{query}」
            </button>
          )}
        </div>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.ul key={account?.id} aria-label="资产" {...content} className="-mx-1">
            <AnimatePresence mode="popLayout" initial={false}>
              {shownAssets.map((a) => {
                const tone = ((a.tone ?? 1) - 1) % 8 + 1;
                const pos = (a.change24h ?? 0) >= 0;
                const valueText = hidden ? "••••" : fmt(a.value);
                return (
                  <motion.li
                    key={a.id}
                    layout={reduce ? false : "position"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: EASE_LEAVE_PANEL }}
                    transition={SPRING_SNAPPY}
                    aria-label={`${a.name}，持有 ${a.amount} ${a.symbol}，${hidden ? "金额已隐藏" : `约 ${fmt(a.value)}`}${a.change24h != null ? `，24 小时${pos ? "涨" : "跌"} ${Math.abs(a.change24h)}%` : ""}`}
                    className="flex items-center gap-3 rounded-xl px-1 py-2"
                  >
                    <span
                      aria-hidden
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-fg-inverse"
                      style={{ background: `var(--chart-${tone})` }}
                    >
                      {a.symbol.slice(0, 2)}
                    </span>
                    <span aria-hidden className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-fg">{a.name}</span>
                      <span className="block truncate font-mono text-xs text-fg-muted">
                        {a.amount.toLocaleString("zh-CN")} {a.symbol}
                      </span>
                    </span>
                    <span aria-hidden className="text-right">
                      <span className="block font-mono text-sm tabular-nums text-fg">{valueText}</span>
                      {a.change24h != null && (
                        <span className={cn("block font-mono text-xs tabular-nums", pos ? "text-success" : "text-danger")}>
                          {pos ? "+" : "−"}
                          {Math.abs(a.change24h).toFixed(1)}%
                        </span>
                      )}
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {shownAssets.length === 0 && <li className="px-1 py-4 text-center text-sm text-fg-muted">没有匹配的资产</li>}
          </motion.ul>
        </AnimatePresence>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
