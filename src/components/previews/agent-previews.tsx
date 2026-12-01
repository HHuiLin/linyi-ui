"use client";

import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";
import type { VoiceOrbState } from "@/registry/agents/voice-orb/component";
import type { DotMatrixMode } from "@/registry/agents/dot-matrix-loader/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const VoiceOrbDemo = dynamic(
  () => import("@/registry/agents/voice-orb/demo").then((m) => ({ default: m.VoiceOrbDemo })),
  { loading: PreviewFallback }
);
const DotMatrixLoaderDemo = dynamic(
  () => import("@/registry/agents/dot-matrix-loader/demo").then((m) => ({ default: m.DotMatrixLoaderDemo })),
  { loading: PreviewFallback }
);
const PromptInputDemo = dynamic(
  () => import("@/registry/agents/prompt-input/demo").then((m) => ({ default: m.PromptInputDemo })),
  { loading: PreviewFallback }
);
const ApprovalCardDemo = dynamic(
  () => import("@/registry/agents/approval-card/demo").then((m) => ({ default: m.ApprovalCardDemo })),
  { loading: PreviewFallback }
);
const FileDiffDemo = dynamic(
  () => import("@/registry/agents/file-diff/demo").then((m) => ({ default: m.FileDiffDemo })),
  { loading: PreviewFallback }
);
const ToolResultDemo = dynamic(
  () => import("@/registry/agents/tool-result/demo").then((m) => ({ default: m.ToolResultDemo })),
  { loading: PreviewFallback }
);
const StreamingResponseDemo = dynamic(
  () => import("@/registry/agents/streaming-response/demo").then((m) => ({ default: m.StreamingResponseDemo })),
  { loading: PreviewFallback }
);
const TodoListDemo = dynamic(
  () => import("@/registry/agents/todo-list/demo").then((m) => ({ default: m.TodoListDemo })),
  { loading: PreviewFallback }
);
const MessageBubbleDemo = dynamic(
  () => import("@/registry/agents/message-bubble/demo").then((m) => ({ default: m.MessageBubbleDemo })),
  { loading: PreviewFallback }
);
const CodeBlockDemo = dynamic(
  () => import("@/registry/agents/code-block/demo").then((m) => ({ default: m.CodeBlockDemo })),
  { loading: PreviewFallback }
);
const CitationsDemo = dynamic(
  () => import("@/registry/agents/citations/demo").then((m) => ({ default: m.CitationsDemo })),
  { loading: PreviewFallback }
);
const AgentActivityDemo = dynamic(
  () => import("@/registry/agents/agent-activity/demo").then((m) => ({ default: m.AgentActivityDemo })),
  { loading: PreviewFallback }
);
const ReasoningTreeDemo = dynamic(
  () => import("@/registry/agents/reasoning-tree/demo").then((m) => ({ default: m.ReasoningTreeDemo })),
  { loading: PreviewFallback }
);
const ModelSelectorDemo = dynamic(
  () => import("@/registry/agents/model-selector/demo").then((m) => ({ default: m.ModelSelectorDemo })),
  { loading: PreviewFallback }
);
const ArtifactSplitDemo = dynamic(
  () => import("@/registry/agents/artifact-split/demo").then((m) => ({ default: m.ArtifactSplitDemo })),
  { loading: PreviewFallback }
);
const RagPanelDemo = dynamic(
  () => import("@/registry/agents/rag-panel/demo").then((m) => ({ default: m.RagPanelDemo })),
  { loading: PreviewFallback }
);
const AgentKanbanDemo = dynamic(
  () => import("@/registry/agents/agent-kanban/demo").then((m) => ({ default: m.AgentKanbanDemo })),
  { loading: PreviewFallback }
);
const PromptLibraryDemo = dynamic(
  () => import("@/registry/agents/prompt-library/demo").then((m) => ({ default: m.PromptLibraryDemo })),
  { loading: PreviewFallback }
);
const MarkdownRendererDemo = dynamic(
  () => import("@/registry/agents/markdown-renderer/demo").then((m) => ({ default: m.MarkdownRendererDemo })),
  { loading: PreviewFallback }
);

const TokenUsageMeterDemo = dynamic(
  () => import("@/registry/agents/token-usage-meter/demo").then((m) => ({ default: m.TokenUsageMeterDemo })),
  { loading: PreviewFallback }
);

const ChainOfThoughtDemo = dynamic(
  () => import("@/registry/agents/chain-of-thought/demo").then((m) => ({ default: m.ChainOfThoughtDemo })),
  { loading: PreviewFallback }
);

const ToolCallTimelineDemo = dynamic(
  () => import("@/registry/agents/tool-call-timeline/demo").then((m) => ({ default: m.ToolCallTimelineDemo })),
  { loading: PreviewFallback }
);

const BranchSwitcherDemo = dynamic(
  () => import("@/registry/agents/branch-switcher/demo").then((m) => ({ default: m.BranchSwitcherDemo })),
  { loading: PreviewFallback }
);

const PromptSuggestionsDemo = dynamic(
  () => import("@/registry/agents/prompt-suggestions/demo").then((m) => ({ default: m.PromptSuggestionsDemo })),
  { loading: PreviewFallback }
);

const McpServerCardDemo = dynamic(
  () => import("@/registry/agents/mcp-server-card/demo").then((m) => ({ default: m.McpServerCardDemo })),
  { loading: PreviewFallback }
);

const MessageScrollerDemo = dynamic(
  () => import("@/registry/agents/message-scroller/demo").then((m) => ({ default: m.MessageScrollerDemo })),
  { loading: PreviewFallback }
);

const VoiceNoteDemo = dynamic(
  () => import("@/registry/agents/voice-note/demo").then((m) => ({ default: m.VoiceNoteDemo })),
  { loading: PreviewFallback }
);

export function AgentPreview({
  slug,
  values = {},
  compact = false,
  stage = false,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  stage?: boolean;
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
      return <PromptInputDemo compact={compact} stage={stage} />;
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
    case "markdown-renderer":
      return (
        <MarkdownRendererDemo
          streaming={Boolean(values.streaming)}
          compact={compact || Boolean(values.compact)}
        />
      );
    case "token-usage-meter":
      return <TokenUsageMeterDemo variant={(values.variant as "bar" | "ring") ?? "bar"} usage={Number(values.usage ?? 62)} compact={compact} />;
    case "chain-of-thought":
      return <ChainOfThoughtDemo status={(values.status as "auto" | "idle" | "streaming" | "done" | "error") ?? "auto"} compact={compact} />;
    case "tool-call-timeline":
      return <ToolCallTimelineDemo live={values.live !== false} compact={compact} />;
    case "branch-switcher":
      return <BranchSwitcherDemo showDiff={values.showDiff !== false} compact={compact} />;
    case "prompt-suggestions":
      return <PromptSuggestionsDemo variant={(values.variant as "card" | "chip") ?? "card"} grouped={values.grouped !== false} compact={compact} />;
    case "mcp-server-card":
      return <McpServerCardDemo status={(values.status as "online" | "connecting" | "error" | "offline") ?? "online"} compact={compact} />;
    case "message-scroller":
      return <MessageScrollerDemo compact={compact} />;
    case "voice-note":
      return <VoiceNoteDemo compact={compact} />;
    default:
      return null;
  }
}
