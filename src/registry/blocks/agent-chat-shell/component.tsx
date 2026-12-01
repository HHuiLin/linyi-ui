"use client";

import * as React from "react";
import { MessagesSquare, PanelRight, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { BranchSwitcher } from "@/registry/agents/branch-switcher/component";
import { ChainOfThought, type ThoughtStatus, type ThoughtStep } from "@/registry/agents/chain-of-thought/component";
import { PromptInput, type PromptStatus, type PromptSubmitPayload } from "@/registry/agents/prompt-input/component";

export interface ChatThread {
  id: string;
  title: string;
  preview?: string;
}

export interface ChatThought {
  status?: ThoughtStatus;
  steps: ThoughtStep[];
  summary?: string;
  durationMs?: number;
}

export interface ChatBranch {
  id: string;
  content: React.ReactNode;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content?: React.ReactNode;
  thought?: ChatThought;
  branches?: ChatBranch[];
}

export interface ChatArtifact {
  id: string;
  title: string;
  meta?: string;
  content: React.ReactNode;
}

export interface ChatContextItem {
  id: string;
  label: string;
  detail?: string;
}

export type ChatPanelTab = "artifacts" | "context";

export interface AgentChatShellProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  /** 左侧会话。传入后为受控 */
  threads?: ChatThread[];
  defaultThreads?: ChatThread[];
  activeThreadId?: string;
  defaultThreadId?: string;
  onThreadChange?: (id: string) => void;
  /** 未受控时组件自己追加一条会话；受控时只回调，由外部追加 */
  onCreateThread?: () => void;
  messages?: ChatMessage[];
  artifacts?: ChatArtifact[];
  contexts?: ChatContextItem[];
  panelOpen?: boolean;
  defaultPanelOpen?: boolean;
  onPanelOpenChange?: (open: boolean) => void;
  panelTab?: ChatPanelTab;
  defaultPanelTab?: ChatPanelTab;
  onPanelTabChange?: (tab: ChatPanelTab) => void;
  promptStatus?: PromptStatus;
  onPromptSubmit?: (payload: PromptSubmitPayload) => void;
  onPromptStop?: () => void;
  promptPlaceholder?: string;
  /** 顶栏标题。不传时使用当前会话名 */
  title?: React.ReactNode;
  compact?: boolean;
}

type Band = "narrow" | "medium" | "wide";

/** 按区块自身宽度分三档。宽度还是 0 时保持宽屏，避免测量前误判 */
function useBand(ref: React.RefObject<HTMLElement | null>): Band {
  const [band, setBand] = React.useState<Band>("wide");
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = (width: number) => {
      if (width <= 0) return;
      const next: Band = width < 560 ? "narrow" : width < 960 ? "medium" : "wide";
      setBand((prev) => (prev === next ? prev : next));
    };
    update(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => update(entries[0]?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return band;
}

function MessageView({ message }: { message: ChatMessage }) {
  const branches = message.branches ?? [];
  const [index, setIndex] = React.useState(Math.max(0, branches.length - 1));
  const safeIndex = Math.min(index, Math.max(0, branches.length - 1));
  const body = branches.length > 0 ? branches[safeIndex]?.content : message.content;
  const mine = message.role === "user";

  return (
    <article className={cn("max-w-[92%] space-y-2", mine ? "ml-auto" : "mr-auto")}>
      <p className="text-[11px] text-fg-muted">{mine ? "你" : "助手"}</p>
      {message.thought && !mine && (
        <ChainOfThought
          status={message.thought.status}
          steps={message.thought.steps}
          summary={message.thought.summary}
          durationMs={message.thought.durationMs}
        />
      )}
      {body && (
        <div className={cn("rounded-panel border px-3 py-2 text-sm leading-relaxed", mine ? "border-line bg-well" : "border-line bg-surface")}>
          {body}
        </div>
      )}
      {branches.length > 1 && (
        <BranchSwitcher count={branches.length} activeIndex={safeIndex} onChange={setIndex} />
      )}
    </article>
  );
}

/**
 * 三栏 AI 对话应用壳：左侧会话列表，中间流式对话，右侧可折叠的产物与上下文。
 * 窄屏把两侧收成盖在对话上的面板，由按钮打开。
 */
export function AgentChatShell({
  threads: threadsProp,
  defaultThreads = [],
  activeThreadId: activeProp,
  defaultThreadId,
  onThreadChange,
  onCreateThread,
  messages = [],
  artifacts = [],
  contexts = [],
  panelOpen: panelProp,
  defaultPanelOpen = false,
  onPanelOpenChange,
  panelTab: tabProp,
  defaultPanelTab = "artifacts",
  onPanelTabChange,
  promptStatus = "idle",
  onPromptSubmit,
  onPromptStop,
  promptPlaceholder = "输入问题，Enter 发送",
  title,
  compact = false,
  className,
  ...props
}: AgentChatShellProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const band = useBand(rootRef);
  const seq = React.useRef(1);

  const [innerThreads, setInnerThreads] = React.useState(defaultThreads);
  const threads = threadsProp ?? innerThreads;
  const [innerActive, setInnerActive] = React.useState(defaultThreadId ?? threads[0]?.id ?? "");
  const activeId = activeProp ?? innerActive;
  const active = threads.find((thread) => thread.id === activeId) ?? threads[0];

  const [innerPanel, setInnerPanel] = React.useState(defaultPanelOpen);
  const [narrowPanel, setNarrowPanel] = React.useState(false);
  const [innerTab, setInnerTab] = React.useState<ChatPanelTab>(defaultPanelTab);
  const tab = tabProp ?? innerTab;
  const [threadsOpen, setThreadsOpen] = React.useState(false);
  const wide = band === "wide";
  const threadsInline = band !== "narrow";
  // 宽屏用侧栏列；更窄时盖层默认收起，避免一打开就把对话挡住
  const panelShown = panelProp !== undefined ? (panelProp ?? false) : wide ? innerPanel : narrowPanel;

  const setActive = (id: string) => {
    if (activeProp === undefined) setInnerActive(id);
    onThreadChange?.(id);
    setThreadsOpen(false);
  };

  const setPanelShown = (open: boolean) => {
    if (panelProp !== undefined) onPanelOpenChange?.(open);
    else if (wide) setInnerPanel(open);
    else setNarrowPanel(open);
    if (open) setThreadsOpen(false);
  };

  const setTab = (next: ChatPanelTab) => {
    if (tabProp === undefined) setInnerTab(next);
    onPanelTabChange?.(next);
    setPanelShown(true);
  };

  const create = () => {
    if (onCreateThread) {
      onCreateThread();
      setThreadsOpen(false);
      return;
    }
    const id = `thread-${seq.current++}`;
    const next = [{ id, title: "新会话" }, ...threads];
    setInnerThreads(next);
    setActive(id);
  };

  const panelInline = wide && panelShown;

  return (
    <section
      ref={rootRef}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-panel border border-line bg-surface",
        compact ? "h-[32rem]" : "h-[40rem]",
        className
      )}
      {...props}
    >
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-3">
        {!threadsInline && (
          <button
            type="button"
            className="ui-btn ui-btn-ghost h-8 gap-1 px-2 text-xs"
            aria-expanded={threadsOpen}
            onClick={() => {
              setThreadsOpen((open) => !open);
              setNarrowPanel(false);
            }}
          >
            <MessagesSquare className="size-3.5" aria-hidden="true" />
            会话列表
          </button>
        )}
        <h2 className="min-w-0 flex-1 truncate text-sm font-medium">{title ?? active?.title ?? "对话"}</h2>
        <button
          type="button"
          className="ui-btn ui-btn-ghost h-8 gap-1 px-2 text-xs"
          aria-expanded={panelShown}
          onClick={() => setPanelShown(!panelShown)}
        >
          <PanelRight className="size-3.5" aria-hidden="true" />
          {panelShown ? "收起侧栏" : "打开侧栏"}
        </button>
      </header>

      <div
        className={cn(
          "relative grid min-h-0 flex-1",
          threadsInline && panelInline && "grid-cols-[13rem_minmax(0,1fr)_16rem]",
          threadsInline && !panelInline && "grid-cols-[13rem_minmax(0,1fr)]",
          !threadsInline && "grid-cols-1"
        )}
      >
        <aside
          className={cn(
            "min-h-0 flex-col border-line bg-surface",
            threadsInline ? "flex border-r" : threadsOpen ? "absolute inset-0 z-30 flex" : "hidden"
          )}
        >
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <button type="button" className="ui-btn ui-btn-default h-8 flex-1 gap-1 text-xs" onClick={create}>
              <Plus className="size-3.5" aria-hidden="true" />
              新建会话
            </button>
            {!threadsInline && (
              <button type="button" className="ui-btn ui-btn-ghost h-8 w-8" aria-label="关闭会话列表" onClick={() => setThreadsOpen(false)}>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2" aria-label="会话" tabIndex={0}>
            {threads.length === 0 && <p className="px-2 py-6 text-center text-xs text-fg-muted">还没有会话</p>}
            {threads.map((thread) => {
              const current = thread.id === active?.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  aria-current={current ? "page" : undefined}
                  onClick={() => setActive(thread.id)}
                  className={cn(
                    "block w-full rounded-well px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    current ? "bg-well" : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
                  )}
                >
                  <span className="block truncate text-sm text-fg">{thread.title}</span>
                  {thread.preview && <span className="mt-0.5 block truncate text-[11px] text-fg-muted">{thread.preview}</span>}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" tabIndex={0} aria-label="消息" role="log">
            {messages.length === 0 && <p className="py-10 text-center text-sm text-fg-muted">这条会话还没有消息</p>}
            {messages.map((message) => (
              <MessageView key={message.id} message={message} />
            ))}
          </div>
          <div className="shrink-0 border-t border-line p-3">
            <PromptInput
              status={promptStatus}
              onSubmit={onPromptSubmit}
              onStop={onPromptStop}
              placeholder={promptPlaceholder}
              compact={compact}
            />
          </div>
        </div>

        <aside
          className={cn(
            "min-h-0 min-w-0 flex-col border-line bg-surface",
            panelInline ? "flex border-l" : panelShown ? "absolute inset-0 z-20 flex" : "hidden"
          )}
        >
          <div className="flex items-center gap-1 border-b border-line px-2 py-2">
            <div role="tablist" aria-label="侧栏" className="flex min-w-0 flex-1 gap-1">
              {(
                [
                  ["artifacts", "产物"],
                  ["context", "上下文"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  className={cn("h-8 rounded-full px-3 text-xs", tab === id ? "bg-well font-medium text-fg" : "text-fg-secondary")}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {!panelInline && (
              <button type="button" className="ui-btn ui-btn-ghost h-8 w-8" aria-label="关闭侧栏" onClick={() => setPanelShown(false)}>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3" tabIndex={0}>
            {tab === "artifacts" && artifacts.length === 0 && <p className="py-8 text-center text-xs text-fg-muted">还没有产物</p>}
            {tab === "artifacts" &&
              artifacts.map((item) => (
                <article key={item.id} className="rounded-well border border-line p-2.5">
                  <h3 className="text-sm font-medium text-fg">{item.title}</h3>
                  {item.meta && <p className="font-mono-num text-[11px] text-fg-muted">{item.meta}</p>}
                  <div className="mt-1 text-xs leading-relaxed text-fg-secondary">{item.content}</div>
                </article>
              ))}
            {tab === "context" && contexts.length === 0 && <p className="py-8 text-center text-xs text-fg-muted">还没有上下文</p>}
            {tab === "context" &&
              contexts.map((item) => (
                <article key={item.id} className="rounded-well border border-line px-2.5 py-2">
                  <h3 className="text-sm text-fg">{item.label}</h3>
                  {item.detail && <p className="mt-0.5 text-[11px] text-fg-muted">{item.detail}</p>}
                </article>
              ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
