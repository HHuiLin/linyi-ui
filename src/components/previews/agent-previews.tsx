"use client";

import { VoiceOrbDemo } from "@/registry/agents/voice-orb/demo";
import type { VoiceOrbState } from "@/registry/agents/voice-orb/component";
import { DotMatrixLoaderDemo } from "@/registry/agents/dot-matrix-loader/demo";
import type { DotMatrixMode } from "@/registry/agents/dot-matrix-loader/component";
import { PromptInputDemo } from "@/registry/agents/prompt-input/demo";
import { ApprovalCardDemo } from "@/registry/agents/approval-card/demo";
import { FileDiffDemo } from "@/registry/agents/file-diff/demo";
import { ToolResultDemo } from "@/registry/agents/tool-result/demo";
import { StreamingResponseDemo } from "@/registry/agents/streaming-response/demo";
import { TodoListDemo } from "@/registry/agents/todo-list/demo";
import { MessageBubbleDemo } from "@/registry/agents/message-bubble/demo";
import { CodeBlockDemo } from "@/registry/agents/code-block/demo";
import { CitationsDemo } from "@/registry/agents/citations/demo";
import { AgentActivityDemo } from "@/registry/agents/agent-activity/demo";
import { ReasoningTreeDemo } from "@/registry/agents/reasoning-tree/demo";
import { ModelSelectorDemo } from "@/registry/agents/model-selector/demo";
import { ArtifactSplitDemo } from "@/registry/agents/artifact-split/demo";
import { RagPanelDemo } from "@/registry/agents/rag-panel/demo";
import { AgentKanbanDemo } from "@/registry/agents/agent-kanban/demo";
import { PromptLibraryDemo } from "@/registry/agents/prompt-library/demo";

export function AgentPreview({
  slug,
  values = {},
  compact = false,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
}) {
  switch (slug) {
    case "voice-orb":
      return (
        <VoiceOrbDemo
          state={(values.state as VoiceOrbState) ?? "listening"}
          compact={compact}
        />
      );
    case "dot-matrix-loader":
      return (
        <DotMatrixLoaderDemo
          mode={(values.mode as DotMatrixMode) ?? "wave"}
          speed={Number(values.speed ?? 1.2)}
          grid={Number(values.grid ?? 7)}
          compact={compact}
        />
      );
    case "prompt-input":
      return <PromptInputDemo compact={compact} />;
    case "approval-card":
      return <ApprovalCardDemo compact={compact} />;
    case "file-diff":
      return <FileDiffDemo compact={compact} />;
    case "tool-result":
      return <ToolResultDemo compact={compact} />;
    case "streaming-response":
      return <StreamingResponseDemo compact={compact} />;
    case "todo-list":
      return <TodoListDemo compact={compact} />;
    case "message-bubble":
      return <MessageBubbleDemo compact={compact} />;
    case "code-block":
      return (
        <CodeBlockDemo
          showLineNumbers={values.showLineNumbers !== false}
          compact={compact}
        />
      );
    case "citations":
      return <CitationsDemo compact={compact} />;
    case "agent-activity":
      return <AgentActivityDemo compact={compact} />;
    case "reasoning-tree":
      return <ReasoningTreeDemo compact={compact} />;
    case "model-selector":
      return <ModelSelectorDemo compact={compact} />;
    case "artifact-split":
      return <ArtifactSplitDemo compact={compact} />;
    case "rag-panel":
      return <RagPanelDemo compact={compact} />;
    case "agent-kanban":
      return <AgentKanbanDemo compact={compact} />;
    case "prompt-library":
      return <PromptLibraryDemo compact={compact} />;
    default:
      return null;
  }
}
