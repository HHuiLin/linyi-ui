"use client";

import * as React from "react";
import { AssistantSidebar, type AssistantContextItem, type AssistantMessage, type AssistantStatus } from "./component";

const REPLY =
  "这一段说的是：退款在审核通过后三个工作日内原路退回，超过七天未到账可以联系客服补查。如果要改成对外公告，建议把「原路退回」放在第一句。";

const PAGE_CONTEXT: AssistantContextItem[] = [{ id: "page", kind: "page", label: "退款政策", detail: "当前页面" }];

export interface AssistantSidebarDemoProps {
  mode?: "push" | "overlay";
  compact?: boolean;
}

export function AssistantSidebarDemo({ mode = "push", compact = false }: AssistantSidebarDemoProps) {
  const articleRef = React.useRef<HTMLElement>(null);
  const [messages, setMessages] = React.useState<AssistantMessage[]>(
    compact ? [{ id: "u0", role: "user", content: "帮我概括这一页" }] : []
  );
  const [status, setStatus] = React.useState<AssistantStatus>("idle");
  const [open, setOpen] = React.useState(true);
  const [unread, setUnread] = React.useState(false);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const reply = React.useCallback(() => {
    setStatus("streaming");
    const id = `a${Date.now()}`;
    const start = window.setTimeout(() => {
      let shown = 0;
      const tick = () => {
        shown = Math.min(REPLY.length, shown + 3);
        const text = REPLY.slice(0, shown);
        setMessages((list) => {
          const rest = list.filter((m) => m.id !== id);
          return [...rest, { id, role: "assistant", content: text }];
        });
        if (shown < REPLY.length) timers.current.push(window.setTimeout(tick, 40));
        else {
          setStatus("done");
          setUnread(true);
        }
      };
      tick();
    }, 1100);
    timers.current.push(start);
  }, []);

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setStatus("done");
  };

  return (
    <div className={compact ? "relative flex h-[300px] w-full overflow-hidden rounded-panel border border-line bg-canvas" : "relative flex h-[480px] w-full overflow-hidden rounded-panel border border-line bg-canvas"}>
      <article ref={articleRef} className="min-w-0 flex-1 overflow-y-auto px-6 py-5">
        <p className="text-xs text-fg-muted">帮助中心 / 售后</p>
        <h3 className="mt-1 text-lg font-medium text-fg">退款政策</h3>
        <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
          订单签收后七天内可以申请退款。审核通过后，款项会在三个工作日内原路退回到付款账户。
        </p>
        <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
          如果超过七天仍未到账，请带上订单号联系客服，我们会补查到账记录。定制商品和已拆封的耗材不支持无理由退款。
        </p>
        {compact ? null : (
          <p className="mt-4 rounded-control bg-well px-3 py-2 text-xs text-fg-muted">
            试试选中上面任意一段文字，助手栏会带上它；按 ⌘ J 或 Ctrl J 收起和展开。
          </p>
        )}
      </article>
      <AssistantSidebar
        mode={mode}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setUnread(false);
        }}
        defaultWidth={compact ? 260 : 340}
        minWidth={compact ? 220 : 300}
        subtitle="已读取当前页面"
        defaultContext={PAGE_CONTEXT}
        selectionScope={articleRef}
        messages={messages}
        status={status}
        unread={unread && !open}
        suggestions={["用一句话概括这一页", "改写成对外公告", "列出退款不支持的情况"]}
        shortcut={compact ? false : "j"}
        onSend={(text) => {
          setMessages((list) => [...list, { id: `u${Date.now()}`, role: "user", content: text }]);
          reply();
        }}
        onStop={stop}
        onNewChat={() => {
          stop();
          setMessages([]);
          setStatus("idle");
        }}
      />
    </div>
  );
}
