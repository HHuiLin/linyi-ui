"use client";

import { useState } from "react";
import { MessageSquare, Database, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { ArtifactSplit } from "@/registry/agents/artifact-split/component";
import { ModelSelector } from "@/registry/agents/model-selector/component";
import { PromptLibrary } from "@/registry/agents/prompt-library/component";
import { RagPanel } from "@/registry/agents/rag-panel/component";
import { ReasoningTree } from "@/registry/agents/reasoning-tree/component";

export function AgentStudioTemplate({ embedded }: { embedded?: boolean }) {
  const [panel, setPanel] = useState<"artifact" | "rag" | "prompts">("artifact");
  const [thread, setThread] = useState(0);
  const threads = ["重构定价矩阵 SKU", "补齐 Select 无障碍", "同步 /llms.txt 索引"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] bg-canvas text-fg">
      {/* Left Threads + Model Selector */}
      <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-line p-3.5 space-y-4 bg-surface-2">
        <div className="space-y-1">
          <div className="px-2 py-1 text-[11px] font-medium text-fg-muted">会话</div>
          {threads.map((t, idx) => (
            <button
              key={t}
              type="button"
              onClick={() => setThread(idx)}
              className={cn(
                "w-full px-2.5 py-2 rounded-[9px] text-left text-xs flex items-center gap-2 cursor-pointer transition-colors",
                thread === idx
                  ? "bg-surface border border-line font-medium text-fg"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-fg-muted" />
              <span className="truncate">{t}</span>
            </button>
          ))}
        </div>

        <ModelSelector className="max-w-none" />
      </aside>

      {/* Center Reasoning + Right Artifact/RAG */}
      <div className="lg:col-span-9 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <span className="text-xs font-semibold">{threads[thread]}</span>
          <div className="inline-flex items-center gap-1">
            {(
              [
                { id: "artifact", label: "产物预览", icon: Sparkles },
                { id: "rag", label: "知识库", icon: Database },
                { id: "prompts", label: "模板库", icon: MessageSquare },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = panel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPanel(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 text-[11px] cursor-pointer transition-colors",
                    active
                      ? "border-accent-border bg-accent-soft text-accent font-medium"
                      : "border-line bg-surface text-fg-secondary"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={cn("grid grid-cols-1 gap-4", !embedded && "xl:grid-cols-12")}>
          <div className={cn(!embedded && "xl:col-span-5")}>
            <ReasoningTree className="max-w-none" />
          </div>
          <div className={cn(!embedded && "xl:col-span-7")}>
            {panel === "artifact" && <ArtifactSplit className="max-w-none" />}
            {panel === "rag" && <RagPanel className="max-w-none" />}
            {panel === "prompts" && <PromptLibrary className="max-w-none" />}
          </div>
        </div>
      </div>
    </div>
  );
}
