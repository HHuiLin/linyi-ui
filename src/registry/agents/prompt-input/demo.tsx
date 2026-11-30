"use client";

import { useState } from "react";
import { PromptInput, type PromptSubmitPayload } from "./component";

export interface PromptInputDemoProps {
  compact?: boolean;
  stage?: boolean;
}

export function PromptInputDemo({ compact = false, stage = false }: PromptInputDemoProps) {
  const [history, setHistory] = useState<PromptSubmitPayload[]>([
    { prompt: "为侧边栏添加键盘快捷键检索", model: "linyi-code", contexts: ["codebase"] },
  ]);

  const handleSubmit = (payload: PromptSubmitPayload) => {
    setHistory((prev) => [payload, ...prev].slice(0, 3));
  };

  if (compact) {
    return (
      <div className={stage ? "w-full" : "w-full max-w-[248px]"}>
        <PromptInput compact defaultValue="" onSubmit={handleSubmit} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[460px] space-y-3">
      <PromptInput onSubmit={handleSubmit} />

      {history.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono-num text-[10px] text-fg-muted mr-1">最近提交</span>
          {history.map((item, idx) => (
            <span
              key={`${item.prompt}-${idx}`}
              className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-pill bg-surface border border-line text-[11px] text-fg-secondary"
            >
              <span className="font-mono-num text-[10px] text-accent">{item.model}</span>
              <span className="truncate max-w-[220px]">{item.prompt}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
