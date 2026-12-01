"use client";

import * as React from "react";
import type { PromptSubmitPayload } from "@/registry/agents/prompt-input/component";
import { AgentChatShell, type ChatArtifact, type ChatContextItem, type ChatMessage, type ChatThread } from "./component";

const THREADS: ChatThread[] = [
  { id: "ware", title: "器物说明", preview: "天青釉洗的口径和釉色" },
  { id: "copy", title: "展陈文案", preview: "首屏标题还缺一句" },
  { id: "eval", title: "评测记录", preview: "三条模型输出待打分" },
];

const MESSAGES: Record<string, ChatMessage[]> = {
  ware: [
    { id: "u1", role: "user", content: "用三句话说明这件天青釉洗，适合放在展签上。" },
    {
      id: "a1",
      role: "assistant",
      thought: {
        status: "done",
        durationMs: 2400,
        summary: "对照图录口径",
        steps: [
          { id: "s1", title: "核对器物名称", detail: "汝窑天青釉洗", status: "done" },
          { id: "s2", title: "整理可写入展签的尺寸", detail: "口径、足径、高", status: "done" },
        ],
      },
      branches: [
        { id: "b1", content: "釉色近雨过天青。口沿一圈浅褐。底部有细碎支钉痕。" },
        { id: "b2", content: "雨过天青，口沿露褐色胎。支钉痕细而疏，宜近看。" },
      ],
    },
  ],
  copy: [{ id: "u2", role: "user", content: "首屏标题想短一些，保留「留白」。" }],
  eval: [],
};

const ARTIFACTS: ChatArtifact[] = [
  { id: "label", title: "展签草稿", meta: "128 字", content: "雨过天青，口沿露褐色胎。支钉痕细而疏，宜近看。" },
];

const CONTEXTS: ChatContextItem[] = [
  { id: "catalog", label: "器物图录", detail: "已索引 42 段" },
  { id: "room", label: "展厅说明", detail: "第三厅 · 宋代" },
];

export function AgentChatShellDemo({ compact = false }: { compact?: boolean }) {
  const [threads, setThreads] = React.useState(THREADS);
  const [active, setActive] = React.useState(THREADS[0].id);
  const [messages, setMessages] = React.useState(MESSAGES);
  const [status, setStatus] = React.useState<"idle" | "streaming">("idle");
  const timer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const submit = (payload: PromptSubmitPayload) => {
    const threadId = active;
    const userId = `u-${Date.now()}`;
    setMessages((prev) => ({
      ...prev,
      [threadId]: [...(prev[threadId] ?? []), { id: userId, role: "user", content: payload.prompt }],
    }));
    setStatus("streaming");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setMessages((prev) => ({
        ...prev,
        [threadId]: [
          ...(prev[threadId] ?? []),
          { id: `a-${userId}`, role: "assistant", content: "已记下。可以继续改字数或语气。" },
        ],
      }));
      setStatus("idle");
    }, 600);
  };

  return (
    <AgentChatShell
      compact={compact}
      threads={threads}
      activeThreadId={active}
      onThreadChange={setActive}
      onCreateThread={() => {
        const id = `thread-${threads.length + 1}`;
        setThreads((prev) => [{ id, title: `会话 ${prev.length + 1}` }, ...prev]);
        setActive(id);
        setMessages((prev) => ({ ...prev, [id]: [] }));
      }}
      messages={messages[active] ?? []}
      artifacts={active === "ware" ? ARTIFACTS : []}
      contexts={CONTEXTS}
      defaultPanelOpen
      promptStatus={status}
      onPromptSubmit={submit}
      onPromptStop={() => {
        if (timer.current !== null) window.clearTimeout(timer.current);
        setStatus("idle");
      }}
    />
  );
}
