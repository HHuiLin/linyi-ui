"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
} from "motion/react";
import { ArrowUp, FileText, Paperclip, PanelRightClose, Plus, RotateCcw, Sparkles, Square, SquarePen, TextQuote, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  SPRING_PANEL,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  panelRecipe,
  rollRecipe,
  staggerDelay,
  swapIconRecipe,
} from "@/lib/motion";
import { useDragGate, useTapGuard } from "@/lib/touch";
import { playSound } from "@/lib/sound";
import { AgentWaitStates } from "@/registry/agents/agent-wait-states/component";

export type AssistantStatus = "idle" | "streaming" | "done" | "error";

export interface AssistantContextItem {
  id: string;
  /** 页面、所选文字或附件，决定胶囊图标 */
  kind: "page" | "selection" | "file";
  /** 胶囊上的名称 */
  label: string;
  /** 补充说明，例如「42 字」 */
  detail?: string;
  /** 所选文字的原文，发送时一并交给 onSend */
  text?: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: React.ReactNode;
}

export interface AssistantSidebarProps {
  /** 是否展开；不传时由组件自己管 */
  open?: boolean;
  /** 初始是否展开 */
  defaultOpen?: boolean;
  /** 展开或收起时调用 */
  onOpenChange?: (open: boolean) => void;
  /** 面板宽度，像素；不传时由组件自己管 */
  width?: number;
  /** 初始宽度 */
  defaultWidth?: number;
  /** 拖动或用方向键改完宽度后调用 */
  onWidthChange?: (width: number) => void;
  /** 最小宽度 */
  minWidth?: number;
  /** 最大宽度 */
  maxWidth?: number;
  /** 宽屏时让页面主体让位（push），还是盖在页面上（overlay）。容器窄于 768px 时总是覆盖 */
  mode?: "push" | "overlay";
  /** 收起后留一条窄栏（rail），还是完全隐藏（hidden） */
  collapsedMode?: "rail" | "hidden";
  /** 标题 */
  title?: string;
  /** 标题下的小字，例如模型名或状态 */
  subtitle?: string;
  /** 上下文胶囊；不传时由组件自己管 */
  context?: AssistantContextItem[];
  /** 初始上下文 */
  defaultContext?: AssistantContextItem[];
  /** 上下文增删后调用 */
  onContextChange?: (items: AssistantContextItem[]) => void;
  /** 监听这个容器里的选区，自动生成「所选文字」胶囊；容器外的选区不收 */
  selectionScope?: React.RefObject<HTMLElement | null>;
  /** 按下上下文条末尾的「添加」时调用；不传时不显示这个按钮 */
  onAddContext?: () => void;
  /** 消息列表 */
  messages?: AssistantMessage[];
  /** 生成状态：idle、streaming、done、error */
  status?: AssistantStatus;
  /** 出错时的说明 */
  error?: string;
  /** 空对话时的建议词，点一下填进输入框 */
  suggestions?: string[];
  /** 输入框占位文字 */
  placeholder?: string;
  /** 发送：输入的文字和当前上下文 */
  onSend?: (text: string, context: AssistantContextItem[]) => void;
  /** 生成中按下停止 */
  onStop?: () => void;
  /** 出错后按下重试 */
  onRetry?: () => void;
  /** 按下新对话；不传时不显示这个按钮 */
  onNewChat?: () => void;
  /** 和 ⌘ 或 Ctrl 组合的切换键，传 false 关掉 */
  shortcut?: string | false;
  /** 收起时窄栏上显示未读圆点 */
  unread?: boolean;
  /** 发送和收到回复时放提示音 */
  sound?: boolean;
  className?: string;
}

const RAIL = 48;
const NARROW = 768;
const KEY_STEP = 16;

const KIND_ICON = { page: FileText, selection: TextQuote, file: Paperclip } as const;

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

function focusables(root: HTMLElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute("aria-hidden"));
}

/**
 * 助手侧栏：贴在页面一侧、能收起的助手，知道用户正在看哪一页、选中了哪段字。
 * 父容器需要是定位容器（relative），覆盖层模式相对它铺开。
 */
export function AssistantSidebar({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  width: widthProp,
  defaultWidth = 360,
  onWidthChange,
  minWidth = 320,
  maxWidth = 560,
  mode = "push",
  collapsedMode = "rail",
  title = "助手",
  subtitle,
  context: contextProp,
  defaultContext = [],
  onContextChange,
  selectionScope,
  onAddContext,
  messages = [],
  status = "idle",
  error,
  suggestions = [],
  placeholder = "问点什么，回车发送",
  onSend,
  onStop,
  onRetry,
  onNewChat,
  shortcut = "j",
  unread = false,
  sound = true,
  className,
}: AssistantSidebarProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const clamp = React.useCallback((w: number) => Math.min(maxWidth, Math.max(minWidth, Math.round(w))), [minWidth, maxWidth]);
  const [width, setWidth] = useControllable(widthProp, clamp(defaultWidth), onWidthChange);
  const [context, setContext] = useControllable(contextProp, defaultContext, onContextChange);
  const [draft, setDraft] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const railButtonRef = React.useRef<HTMLButtonElement>(null);
  const returnFocus = React.useRef<HTMLElement | null>(null);

  // 容器窄于 768px 时改为覆盖层
  const [parentWidth, setParentWidth] = React.useState(0);
  const narrow = parentWidth > 0 && parentWidth < NARROW;
  React.useLayoutEffect(() => {
    const parent = rootRef.current?.parentElement;
    if (!parent) return;
    const update = () => setParentWidth(parent.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);
  const overlay = narrow || mode === "overlay";

  /* ---------- 展开与收起 ---------- */

  const setOpenWithFocus = React.useCallback(
    (next: boolean) => {
      if (next === open) return;
      if (next) {
        const active = document.activeElement;
        returnFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
      }
      setOpen(next);
    },
    [open, setOpen]
  );

  const firstRender = React.useRef(true);
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const raf = requestAnimationFrame(() => {
      if (open) inputRef.current?.focus();
      else (returnFocus.current?.isConnected ? returnFocus.current : railButtonRef.current)?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // ⌘J 或 Ctrl J 切换
  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      event.preventDefault();
      setOpenWithFocus(!open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, open, setOpenWithFocus]);

  /* ---------- 宽度：拖动时直接写样式，松手再回写 ---------- */

  const widthMV = useMotionValue(open && !overlay ? width : overlay ? 0 : RAIL);
  const dragging = React.useRef(false);
  React.useEffect(() => {
    if (dragging.current) return;
    const target = overlay ? 0 : open ? width : collapsedMode === "rail" ? RAIL : 0;
    if (reduce || overlay) {
      widthMV.set(target);
      return;
    }
    const controls = animate(widthMV, target, SPRING_PANEL);
    return () => controls.stop();
  }, [open, width, overlay, collapsedMode, reduce, widthMV]);

  const panelWidthMV = useMotionValue(width);
  React.useEffect(() => {
    if (!dragging.current) panelWidthMV.set(width);
  }, [width, panelWidthMV]);

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    dragging.current = true;
    const startX = event.clientX;
    const startWidth = width;
    let latest = startWidth;
    const move = (e: PointerEvent) => {
      latest = clamp(startWidth + (startX - e.clientX));
      panelWidthMV.set(latest);
      if (!overlay) widthMV.set(latest);
    };
    const up = () => {
      dragging.current = false;
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      if (latest !== width) setWidth(latest);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  };

  const onSeparatorKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = width + KEY_STEP;
    else if (event.key === "ArrowRight") next = width - KEY_STEP;
    else if (event.key === "Home") next = minWidth;
    else if (event.key === "End") next = maxWidth;
    if (next === null) return;
    event.preventDefault();
    setWidth(clamp(next));
  };

  /* ---------- 窄屏覆盖层：往右划关闭 ---------- */

  const sheetX = useMotionValue(0);
  const gate = useDragGate(panelRef, "x");
  const tapGuard = useTapGuard();
  const swipe = React.useRef<{ x: number; dx: number } | null>(null);

  const onPanelPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!overlay || event.pointerType !== "touch") return;
    gate.down(event, (origin) => {
      swipe.current = { x: origin.clientX, dx: 0 };
    });
  };
  const onPanelPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!overlay || event.pointerType !== "touch") return;
    if (!gate.move(event) || !swipe.current) return;
    const dx = Math.max(0, event.clientX - swipe.current.x);
    swipe.current.dx = dx;
    tapGuard.markDragged();
    if (!reduce) sheetX.set(dx);
  };
  const onPanelPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!overlay || event.pointerType !== "touch") return;
    const result = gate.up(event);
    const dx = swipe.current?.dx ?? 0;
    swipe.current = null;
    if (!result.dragged) return;
    if (dx > 80) {
      setOpenWithFocus(false);
    } else if (!reduce) {
      animate(sheetX, 0, SPRING_PANEL);
    }
  };
  React.useEffect(() => {
    if (open) sheetX.set(0);
  }, [open, sheetX]);

  // 覆盖层锁焦点，Escape 关闭
  const onPanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!overlay) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpenWithFocus(false);
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = focusables(panelRef.current);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /* ---------- 上下文 ---------- */

  const contextRef = React.useRef(context);
  contextRef.current = context;
  React.useEffect(() => {
    const scope = selectionScope?.current;
    if (!scope) return;
    let timer = 0;
    const onChange = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const selection = document.getSelection();
        if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
        const range = selection.getRangeAt(0);
        if (!scope.contains(range.commonAncestorContainer)) return;
        const text = selection.toString().trim();
        if (!text) return;
        const count = [...text.replace(/\s/g, "")].length;
        const item: AssistantContextItem = { id: "selection", kind: "selection", label: "所选文字", detail: `${count} 字`, text };
        const rest = contextRef.current.filter((c) => c.id !== "selection");
        setContext([...rest, item]);
      }, 160);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
    };
  }, [selectionScope, setContext]);

  const removeContext = (id: string) => {
    setContext(context.filter((c) => c.id !== id));
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  /* ---------- 消息 ---------- */

  const prevStatus = React.useRef(status);
  React.useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (prev === "streaming" && status === "done") {
      setAnnouncement("助手已回复");
      if (sound) playSound("receive");
    } else if (status === "error" && prev !== "error") {
      setAnnouncement(error ? `出错了：${error}` : "出错了");
    }
  }, [status, error, sound]);

  React.useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
    if (near) log.scrollTop = log.scrollHeight;
  }, [messages, status]);

  const send = () => {
    const text = draft.trim();
    if (!text || status === "streaming") return;
    onSend?.(text, context);
    if (sound) playSound("send");
    setDraft("");
  };

  // 输入框随内容长高，最多六行
  React.useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 6 * 20 + 16)}px`;
  }, [draft, open]);

  const last = messages[messages.length - 1];
  const waiting = status === "streaming" && (!last || last.role === "user");
  const recipe = panelRecipe(reduce, "x", 1);
  const iconRecipe = swapIconRecipe(reduce);
  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 8 };
  const enterTransition = reduce ? { duration: 0.12 } : SPRING_SMOOTH;

  /* ---------- 面板内容 ---------- */

  const panel = (
    <motion.div
      key="panel"
      className="flex h-full min-h-0 flex-col"
      initial={recipe.initial}
      animate={recipe.animate}
      exit={recipe.exit}
    >
      <header className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium text-fg">{title}</h2>
          {subtitle ? <p className="truncate text-xs text-fg-muted">{subtitle}</p> : null}
        </div>
        {onNewChat ? (
          <button
            type="button"
            aria-label="新对话"
            onClick={onNewChat}
            className="inline-flex size-8 items-center justify-center rounded-control text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
          >
            <SquarePen className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label="收起助手"
          aria-keyshortcuts={shortcut ? `Meta+${shortcut.toUpperCase()} Control+${shortcut.toUpperCase()}` : undefined}
          onClick={() => setOpenWithFocus(false)}
          className="inline-flex size-8 items-center justify-center rounded-control text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          {overlay ? <X className="size-4" aria-hidden="true" /> : <PanelRightClose className="size-4" aria-hidden="true" />}
        </button>
      </header>

      {context.length > 0 || onAddContext ? (
        <div role="group" aria-label="上下文" className="flex flex-wrap items-center gap-1.5 border-b border-line px-3 py-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {context.map((item) => {
              const Icon = KIND_ICON[item.kind];
              return (
                <motion.span
                  key={item.id}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                  transition={reduce ? { duration: 0.12 } : SPRING_SNAPPY}
                  className="inline-flex h-7 max-w-full items-center gap-1 rounded-pill border border-line bg-well pl-2 pr-0.5 text-xs text-fg-secondary"
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate text-fg">{item.label}</span>
                  {item.detail ? (
                    <span className="relative inline-flex shrink-0 overflow-hidden font-mono-num text-fg-muted">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={item.detail} {...rollRecipe(reduce)}>
                          {item.detail}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  ) : null}
                  <button
                    type="button"
                    aria-label={`移除上下文：${item.label}`}
                    onClick={() => removeContext(item.id)}
                    className="inline-flex size-6 items-center justify-center rounded-full text-fg-muted outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </motion.span>
              );
            })}
          </AnimatePresence>
          {onAddContext ? (
            <button
              type="button"
              onClick={onAddContext}
              className="inline-flex h-7 items-center gap-1 rounded-pill px-2 text-xs text-fg-muted outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              添加
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        ref={logRef}
        role="log"
        aria-live="off"
        aria-label="对话记录"
        aria-busy={status === "streaming" || undefined}
        tabIndex={0}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/35"
      >
        {messages.length === 0 && !waiting ? (
          <div className="flex h-full flex-col justify-end gap-2">
            <p className="text-sm text-fg-muted">我能看到你正在看的内容，选中一段文字再提问会更准。</p>
            {suggestions.length > 0 ? (
              <ul className="flex flex-col gap-1.5" aria-label="建议">
                {suggestions.map((s, i) => (
                  <motion.li
                    key={s}
                    initial={enter}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...enterTransition, delay: reduce ? 0 : staggerDelay(i, suggestions.length, 0.05) }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(s);
                        requestAnimationFrame(() => inputRef.current?.focus());
                      }}
                      className="w-full rounded-control border border-line bg-surface px-3 py-2 text-left text-sm text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                    >
                      {s}
                    </button>
                  </motion.li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={enter}
            animate={{ opacity: 1, y: 0 }}
            transition={enterTransition}
            className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-panel px-3 py-2 text-sm leading-relaxed",
                m.role === "user" ? "bg-accent-soft text-fg" : "bg-well text-fg"
              )}
            >
              <span className="sr-only">{m.role === "user" ? "你：" : "助手："}</span>
              {m.content}
            </div>
          </motion.div>
        ))}
        {waiting ? (
          <motion.div initial={enter} animate={{ opacity: 1, y: 0 }} transition={enterTransition}>
            <AgentWaitStates phase="thinking" size="sm" />
          </motion.div>
        ) : null}
        {status === "error" ? (
          <motion.div
            initial={enter}
            animate={{ opacity: 1, y: 0 }}
            transition={enterTransition}
            className="flex items-center gap-2 rounded-control border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            <span className="flex-1">{error ?? "这次没有回复成功。"}</span>
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-7 items-center gap-1 rounded-control px-2 text-danger outline-none hover:bg-surface/60 focus-visible:ring-2 focus-visible:ring-accent/35"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                重试
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </div>

      <form
        className="border-t border-line p-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <div className="flex items-end gap-2 rounded-control border border-line bg-surface px-2.5 py-1.5 focus-within:border-accent-border focus-within:ring-2 focus-within:ring-accent/20">
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            aria-label="给助手发消息"
            placeholder={placeholder}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey) return;
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              event.preventDefault();
              send();
            }}
            className="max-h-[136px] min-h-[24px] flex-1 resize-none bg-transparent py-1 text-sm leading-5 text-fg outline-none placeholder:text-fg-muted"
          />
          {status === "streaming" && onStop ? (
            <button
              type="button"
              aria-label="停止生成"
              onClick={onStop}
              className="relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-fg text-fg-inverse outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key="stop" {...iconRecipe}>
                  <Square className="size-3 fill-current" aria-hidden="true" />
                </motion.span>
              </AnimatePresence>
            </button>
          ) : (
            <button
              type="submit"
              aria-label="发送"
              disabled={!draft.trim() || status === "streaming"}
              className="relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-accent-fg outline-none transition-opacity duration-150 hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-40"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key="send" {...iconRecipe}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                </motion.span>
              </AnimatePresence>
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );

  const resizeHandle = (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="调整助手宽度"
      aria-valuenow={width}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      tabIndex={0}
      onPointerDown={startResize}
      onKeyDown={onSeparatorKey}
      className="group absolute inset-y-0 left-0 z-10 hidden w-3 cursor-col-resize touch-none outline-none [@media(pointer:fine)]:block focus-visible:block"
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-colors duration-150 group-hover:bg-accent group-focus-visible:bg-accent" />
    </div>
  );

  const rail =
    collapsedMode === "rail" ? (
      <motion.div
        key="rail"
        className={cn(
          "flex items-start justify-center",
          overlay ? "absolute bottom-3 right-3 z-20" : "h-full w-full pt-2.5"
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: reduce ? { duration: 0.12 } : { ...EASE_OUT, delay: 0.08 } }}
        exit={{ opacity: 0, transition: { duration: 0.08 } }}
      >
        <button
          ref={railButtonRef}
          type="button"
          aria-label={unread ? "展开助手，有新消息" : "展开助手"}
          aria-expanded={false}
          aria-keyshortcuts={shortcut ? `Meta+${shortcut.toUpperCase()} Control+${shortcut.toUpperCase()}` : undefined}
          onClick={() => setOpenWithFocus(true)}
          className={cn(
            "relative inline-flex items-center justify-center text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent/35",
            overlay
              ? "size-11 rounded-full border border-line bg-surface shadow-[var(--shadow-popover)]"
              : "size-9 rounded-control hover:bg-surface-hover"
          )}
        >
          <Sparkles className="size-4" aria-hidden="true" />
          <AnimatePresence>
            {unread ? (
              <motion.span
                key="dot"
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger ring-2 ring-surface"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
              />
            ) : null}
          </AnimatePresence>
        </button>
      </motion.div>
    ) : null;

  return (
    <motion.div
      ref={rootRef}
      data-state={open ? "open" : "closed"}
      data-mode={overlay ? "overlay" : "push"}
      className={cn("relative h-full shrink-0", overlay ? "absolute inset-y-0 right-0 z-20 w-0" : "overflow-hidden", className)}
      style={{ width: widthMV }}
    >
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>

      {overlay ? (
        <>
          <AnimatePresence>
            {open ? (
              <motion.div
                key="backdrop"
                aria-hidden="true"
                className="absolute inset-y-0 right-0 z-20 bg-inverse/30"
                style={{ width: parentWidth || "100vw" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0.12 } : EASE_OUT}
                onClick={() => setOpenWithFocus(false)}
                {...tapGuard.handlers}
              />
            ) : null}
          </AnimatePresence>
          <AnimatePresence>
            {open ? (
              <motion.div
                key="sheet"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="absolute inset-y-0 right-0 z-30 flex flex-col border-l border-line bg-surface shadow-[var(--shadow-dialog)] [touch-action:pan-y]"
                style={{
                  width: narrow ? Math.min(width, Math.max(0, parentWidth - 24)) : panelWidthMV,
                  x: sheetX,
                }}
                initial={reduce ? { opacity: 0 } : { x: "100%" }}
                animate={reduce ? { opacity: 1 } : { x: 0 }}
                exit={reduce ? { opacity: 0, transition: { duration: 0.08 } } : { x: "100%" }}
                transition={reduce ? { duration: 0.12 } : SPRING_PANEL}
                onKeyDown={onPanelKeyDown}
                onPointerDown={onPanelPointerDown}
                onPointerMove={onPanelPointerMove}
                onPointerUp={onPanelPointerUp}
                onPointerCancel={() => {
                  gate.cancel();
                  swipe.current = null;
                }}
              >
                {narrow ? null : resizeHandle}
                {panel}
              </motion.div>
            ) : null}
          </AnimatePresence>
          <AnimatePresence>{open ? null : rail}</AnimatePresence>
        </>
      ) : (
        <motion.aside
          ref={panelRef}
          aria-label={title}
          className="absolute inset-y-0 right-0 flex flex-col overflow-hidden border-l border-line bg-surface"
          style={{ width: open ? panelWidthMV : "100%" }}
        >
          {open ? resizeHandle : null}
          <AnimatePresence mode="popLayout" initial={false}>
            {open ? panel : rail}
          </AnimatePresence>
        </motion.aside>
      )}
    </motion.div>
  );
}
