"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import { ArrowDown, ArrowUp, CornerDownLeft, Clock3, Search, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE_PANEL,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  SPRING_MORPH,
  SPRING_SNAPPY,
  panelRecipe,
} from "@/lib/motion";
import { useTapGuard } from "@/lib/touch";

export interface MorphingSearchItem {
  /** 唯一键 */
  id: string;
  /** 结果行的标题，参与匹配 */
  title: string;
  /** 标题下的说明，参与匹配 */
  description?: string;
  /** 所在分组的名称；不传时归入「结果」 */
  group?: string;
  /** 不显示、但参与匹配的关键词 */
  keywords?: string[];
  /** 行首图标 */
  icon?: LucideIcon;
  /** 选中这一条时调用，先于整体的 onSelect */
  onSelect?: () => void;
}

export interface MorphingSearchProps {
  /** 可搜索的条目，按标题、说明和关键词匹配 */
  items: MorphingSearchItem[];
  /** 空查询时列出的最近搜索词，点一下填进输入框 */
  recent?: string[];
  /** 占位文字，同时是输入框的名称 */
  placeholder?: string;
  /** 不在输入框里时按这个键打开；传 false 关掉 */
  shortcut?: string | false;
  /** 收起时只显示一个放大镜图标 */
  iconOnly?: boolean;
  /** 面板从触发器的哪一边长出 */
  align?: "start" | "end";
  /** 展开后的面板宽度，像素 */
  panelWidth?: number;
  /** 没有结果时的说明 */
  emptyMessage?: string;
  /** 是否展开；不传时由组件自己管 */
  open?: boolean;
  /** 初始是否展开 */
  defaultOpen?: boolean;
  /** 展开或收起时调用 */
  onOpenChange?: (open: boolean) => void;
  /** 查询文字变化时调用，可以用来换成服务端结果 */
  onQueryChange?: (query: string) => void;
  /** 选中一条后调用，随后面板收起 */
  onSelect?: (item: MorphingSearchItem) => void;
  className?: string;
}

type Row =
  | { kind: "recent"; key: string; term: string }
  | { kind: "item"; key: string; item: MorphingSearchItem };

interface Section {
  label: string;
  rows: Row[];
}

const DEFAULT_GROUP = "结果";

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = React.useState(initial);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [current, set] as const;
}

function matches(item: MorphingSearchItem, q: string) {
  if (!q) return true;
  const hay = [item.title, item.description ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

/** 把标题里命中的字包上 mark，读屏仍按整段文字读 */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  if (!q) return <>{text}</>;
  const index = text.toLowerCase().indexOf(q);
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-[3px] bg-accent-soft px-px text-accent">{text.slice(index, index + q.length)}</mark>
      {text.slice(index + q.length)}
    </>
  );
}

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

function focusables(root: HTMLElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
  );
}

/**
 * 形变搜索：搜索框或放大镜图标原地长成带分组结果的面板，选中一条就收回去。
 * 外层是定位容器，面板相对它铺开；展开时页面盖一层轻遮罩。
 */
export function MorphingSearch({
  items,
  recent = [],
  placeholder = "搜索",
  shortcut = "/",
  iconOnly = false,
  align = "start",
  panelWidth = 440,
  emptyMessage = "没有找到相关结果",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onQueryChange,
  onSelect,
  className,
}: MorphingSearchProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [query, setQueryState] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  const id = React.useId();
  const shellId = `${id}-shell`;
  const listId = `${id}-list`;
  const titleId = `${id}-title`;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const tapGuard = useTapGuard();
  const openedShortcutRef = React.useRef<string | null>(null);
  const [shiftX, setShiftX] = React.useState(0);

  const setQuery = (next: string) => {
    setQueryState(next);
    setActive(0);
    onQueryChange?.(next);
  };

  /* ---------- 结果分组 ---------- */

  const sections = React.useMemo<Section[]>(() => {
    const q = query.trim();
    const out: Section[] = [];
    if (!q && recent.length) {
      out.push({ label: "最近搜索", rows: recent.map((term) => ({ kind: "recent", key: `recent:${term}`, term })) });
    }
    const groups = new Map<string, Row[]>();
    for (const item of items) {
      if (!matches(item, q)) continue;
      const label = item.group ?? DEFAULT_GROUP;
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push({ kind: "item", key: item.id, item });
    }
    for (const [label, rows] of groups) out.push({ label, rows });
    return out;
  }, [items, recent, query]);

  const rows = React.useMemo(() => sections.flatMap((s) => s.rows), [sections]);
  const resultCount = rows.filter((r) => r.kind === "item").length;
  const activeIndex = rows.length ? Math.min(active, rows.length - 1) : -1;
  const activeRow = activeIndex >= 0 ? rows[activeIndex] : null;
  const optionId = (row: Row) => `${id}-opt-${row.key.replace(/[^\w-]/g, "_")}`;

  // 结果数量变化时播报，输入停顿后再说，避免每敲一个字都播
  React.useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setAnnouncement(query.trim() ? (resultCount ? `找到 ${resultCount} 条结果` : emptyMessage) : "");
    }, 400);
    return () => window.clearTimeout(timer);
  }, [open, query, resultCount, emptyMessage]);

  // 高亮行滚进视野
  React.useEffect(() => {
    if (!open || !activeRow) return;
    const el = document.getElementById(optionId(activeRow));
    el?.scrollIntoView?.({ block: "nearest" });
    // optionId 只依赖 id，稳定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeRow]);

  /* ---------- 开合与焦点 ---------- */

  const close = React.useCallback(() => {
    setOpen(false);
    setQueryState("");
    setActive(0);
    setAnnouncement("");
  }, [setOpen]);

  const wasOpen = React.useRef(open);
  React.useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) {
      const raf = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(raf);
    }
    triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  // 展开时按视口边界修正水平偏移，避免窄屏左侧或右侧溢出裁切
  React.useLayoutEffect(() => {
    if (!open) {
      setShiftX(0);
      return;
    }
    const measure = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const vw = window.innerWidth;
      const margin = 16;
      const w = Math.min(panelWidth, vw - margin * 2);
      const rect = trigger.getBoundingClientRect();
      const left = align === "end" ? rect.right - w : rect.left;
      const right = left + w;
      if (left < margin) setShiftX(Math.round(margin - left));
      else if (right > vw - margin) setShiftX(Math.round(vw - margin - right));
      else setShiftX(0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, panelWidth, align]);

  // 单键快捷键：焦点在其他输入框里时不生效
  React.useEffect(() => {
    if (!shortcut || open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.key.toLowerCase() !== shortcut.toLowerCase() || isEditable(event.target)) return;
      event.preventDefault();
      openedShortcutRef.current = event.key;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, open, setOpen]);

  // 快捷键抬起或短暂超时后清除防漏字标记，避免把触发键本身带进输入框
  React.useEffect(() => {
    if (!open || !openedShortcutRef.current) return;
    const clear = () => {
      openedShortcutRef.current = null;
    };
    window.addEventListener("keyup", clear, { once: true });
    const timer = window.setTimeout(clear, 120);
    return () => {
      window.removeEventListener("keyup", clear);
      window.clearTimeout(timer);
    };
  }, [open]);

  const choose = (row: Row) => {
    if (row.kind === "recent") {
      setQuery(row.term);
      inputRef.current?.focus();
      return;
    }
    row.item.onSelect?.();
    onSelect?.(row.item);
    close();
  };

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    const count = rows.length;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (count) setActive((activeIndex + 1) % count);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (count) setActive((activeIndex - 1 + count) % count);
        break;
      case "Home":
        if (!count || query) return;
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        if (!count || query) return;
        event.preventDefault();
        setActive(count - 1);
        break;
      case "Enter":
        event.preventDefault();
        if (activeRow) choose(activeRow);
        break;
      case "Escape":
        event.preventDefault();
        if (query) setQuery("");
        else close();
        break;
    }
  };

  // Tab 锁在面板里；Esc 在面板任意处都能关
  const onPanelKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && event.target !== inputRef.current) {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const list = focusables(panelRef.current);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /* ---------- 渲染 ---------- */

  const shellTransition = reduce ? FADE_REDUCED_IN : SPRING_MORPH;
  const content = panelRecipe(reduce);
  const shortcutHint = shortcut ? (shortcut === "/" ? "/" : shortcut.toUpperCase()) : null;

  return (
    <div
      data-slot="morphing-search"
      data-state={open ? "open" : "closed"}
      className={cn("relative inline-flex", open && "z-50", className)}
    >
      {/* 遮罩 */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="scrim"
            aria-hidden
            className="fixed inset-0 z-40 bg-inverse/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
            exit={{ opacity: 0, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE_PANEL }}
            onClick={close}
            {...tapGuard.handlers}
          />
        )}
      </AnimatePresence>

      <LayoutGroup id={id}>
        {/* 触发器：展开时留着占位，保持页面不跳 */}
        <motion.button
          ref={triggerRef}
          type="button"
          layoutId={reduce ? undefined : shellId}
          transition={shellTransition}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={iconOnly ? placeholder : undefined}
          onClick={() => setOpen(true)}
          style={{ borderRadius: 999 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className={cn(
            "group relative flex h-10 items-center gap-2 border border-line bg-surface text-sm text-fg-muted shadow-sm outline-none",
            "transition-colors hover:border-line-strong hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35",
            iconOnly ? "w-10 justify-center" : "w-44 px-3.5 sm:w-64",
            open && "pointer-events-none invisible"
          )}
        >
          <motion.span layoutId={reduce ? undefined : `${shellId}-icon`} transition={shellTransition} className="flex shrink-0">
            <Search className="size-4" aria-hidden />
          </motion.span>
          {!iconOnly && (
            <>
              <span className="min-w-0 flex-1 truncate text-left">{placeholder}</span>
              {shortcutHint && (
                <kbd className="rounded-md border border-line bg-surface-2 px-1.5 font-mono text-[11px] leading-5 text-fg-muted">
                  {shortcutHint}
                </kbd>
              )}
            </>
          )}
        </motion.button>

        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              layoutId={reduce ? undefined : shellId}
              transition={shellTransition}
              initial={reduce ? { opacity: 0 } : undefined}
              animate={reduce ? { opacity: 1 } : undefined}
              exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : undefined}
              onKeyDown={onPanelKey}
              style={{
                borderRadius: 20,
                width: panelWidth,
                ...(align === "end"
                  ? { right: shiftX ? -shiftX : 0 }
                  : { left: shiftX ? shiftX : 0 }),
              }}
              className="absolute top-0 z-50 flex max-h-[min(30rem,80vh)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden border border-line bg-surface/95 shadow-popover backdrop-blur-xl"
            >
              <h2 id={titleId} className="sr-only">
                {placeholder}
              </h2>
              <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-3.5">
                <motion.span layoutId={reduce ? undefined : `${shellId}-icon`} transition={shellTransition} className="flex shrink-0 text-fg-muted">
                  <Search className="size-4" aria-hidden />
                </motion.span>
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeRow ? optionId(activeRow) : undefined}
                  aria-label={placeholder}
                  placeholder={placeholder}
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (openedShortcutRef.current && query === "" && next.toLowerCase() === openedShortcutRef.current.toLowerCase()) {
                      openedShortcutRef.current = null;
                      return;
                    }
                    openedShortcutRef.current = null;
                    setQuery(next);
                  }}
                  onKeyDown={onInputKey}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-muted"
                />
                <button
                  type="button"
                  onClick={close}
                  aria-label="关闭搜索"
                  className="flex size-7 items-center justify-center rounded-full text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <motion.div {...content} className="flex min-h-0 flex-1 flex-col">
                <div ref={listRef} id={listId} role="listbox" aria-label="搜索结果" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                  {rows.length === 0 ? (
                    <p className="px-3 py-8 text-center text-sm text-fg-muted">{emptyMessage}</p>
                  ) : (
                    <AnimatePresence mode="popLayout" initial={false}>
                      {sections.map((section) => (
                        <motion.div
                          key={section.label}
                          role="group"
                          aria-label={section.label}
                          layout={reduce ? false : "position"}
                          transition={SPRING_SNAPPY}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
                          exit={{ opacity: 0, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE_PANEL }}
                          className="pb-1"
                        >
                          <div aria-hidden className="px-2.5 pb-1 pt-2 text-[11px] font-medium tracking-wide text-fg-muted">
                            {section.label}
                          </div>
                          {section.rows.map((row) => {
                            const isActive = activeRow?.key === row.key;
                            const index = rows.indexOf(row);
                            const Icon = row.kind === "recent" ? Clock3 : row.item.icon;
                            return (
                              <div
                                key={row.key}
                                id={optionId(row)}
                                role="option"
                                aria-selected={isActive}
                                onPointerMove={() => !isActive && setActive(index)}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => choose(row)}
                                className="relative flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2"
                              >
                                {isActive && (
                                  <motion.span
                                    aria-hidden
                                    layoutId={reduce ? undefined : `${id}-highlight`}
                                    transition={SPRING_SNAPPY}
                                    className="absolute inset-0 rounded-xl bg-surface-hover"
                                  />
                                )}
                                {Icon && (
                                  <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-secondary">
                                    <Icon className="size-4" aria-hidden />
                                  </span>
                                )}
                                <span className="relative min-w-0 flex-1">
                                  <span className="block truncate text-sm text-fg">
                                    {row.kind === "recent" ? row.term : <Highlight text={row.item.title} query={query} />}
                                  </span>
                                  {row.kind === "item" && row.item.description && (
                                    <span className="block truncate text-xs text-fg-muted">
                                      <Highlight text={row.item.description} query={query} />
                                    </span>
                                  )}
                                </span>
                                {isActive && (
                                  <CornerDownLeft aria-hidden className="relative size-3.5 shrink-0 text-fg-muted" />
                                )}
                              </div>
                            );
                          })}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
                <div aria-hidden className="flex shrink-0 items-center gap-3 border-t border-line px-3.5 py-2 text-[11px] text-fg-muted">
                  <span className="inline-flex items-center gap-1">
                    <ArrowUp className="size-3" />
                    <ArrowDown className="size-3" />
                    选择
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CornerDownLeft className="size-3" />
                    打开
                  </span>
                  <span className="ml-auto">Esc 先清空，再关闭</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
