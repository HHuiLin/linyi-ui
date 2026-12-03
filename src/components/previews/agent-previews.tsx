"use client";

import { bindDemo } from "./bind-demo";
import type { VoiceOrbState } from "@/registry/agents/voice-orb/component";
import type { DotMatrixMode } from "@/registry/agents/dot-matrix-loader/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const VoiceOrbDemo = bindDemo(() => import("@/registry/agents/voice-orb/demo").then((m) => ({ default: m.VoiceOrbDemo })));
const DotMatrixLoaderDemo = bindDemo(() => import("@/registry/agents/dot-matrix-loader/demo").then((m) => ({ default: m.DotMatrixLoaderDemo })));
const PromptInputDemo = bindDemo(() => import("@/registry/agents/prompt-input/demo").then((m) => ({ default: m.PromptInputDemo })));
const ApprovalCardDemo = bindDemo(() => import("@/registry/agents/approval-card/demo").then((m) => ({ default: m.ApprovalCardDemo })));
const FileDiffDemo = bindDemo(() => import("@/registry/agents/file-diff/demo").then((m) => ({ default: m.FileDiffDemo })));
const ToolResultDemo = bindDemo(() => import("@/registry/agents/tool-result/demo").then((m) => ({ default: m.ToolResultDemo })));
const StreamingResponseDemo = bindDemo(() => import("@/registry/agents/streaming-response/demo").then((m) => ({ default: m.StreamingResponseDemo })));
const TodoListDemo = bindDemo(() => import("@/registry/agents/todo-list/demo").then((m) => ({ default: m.TodoListDemo })));
const MessageBubbleDemo = bindDemo(() => import("@/registry/agents/message-bubble/demo").then((m) => ({ default: m.MessageBubbleDemo })));
const CodeBlockDemo = bindDemo(() => import("@/registry/agents/code-block/demo").then((m) => ({ default: m.CodeBlockDemo })));
const CitationsDemo = bindDemo(() => import("@/registry/agents/citations/demo").then((m) => ({ default: m.CitationsDemo })));
const AgentActivityDemo = bindDemo(() => import("@/registry/agents/agent-activity/demo").then((m) => ({ default: m.AgentActivityDemo })));
const ReasoningTreeDemo = bindDemo(() => import("@/registry/agents/reasoning-tree/demo").then((m) => ({ default: m.ReasoningTreeDemo })));
const ModelSelectorDemo = bindDemo(() => import("@/registry/agents/model-selector/demo").then((m) => ({ default: m.ModelSelectorDemo })));
const ArtifactSplitDemo = bindDemo(() => import("@/registry/agents/artifact-split/demo").then((m) => ({ default: m.ArtifactSplitDemo })));
const RagPanelDemo = bindDemo(() => import("@/registry/agents/rag-panel/demo").then((m) => ({ default: m.RagPanelDemo })));
const AgentKanbanDemo = bindDemo(() => import("@/registry/agents/agent-kanban/demo").then((m) => ({ default: m.AgentKanbanDemo })));
const PromptLibraryDemo = bindDemo(() => import("@/registry/agents/prompt-library/demo").then((m) => ({ default: m.PromptLibraryDemo })));
const MarkdownRendererDemo = bindDemo(() => import("@/registry/agents/markdown-renderer/demo").then((m) => ({ default: m.MarkdownRendererDemo })));

const TokenUsageMeterDemo = bindDemo(() => import("@/registry/agents/token-usage-meter/demo").then((m) => ({ default: m.TokenUsageMeterDemo })));

const ChainOfThoughtDemo = bindDemo(() => import("@/registry/agents/chain-of-thought/demo").then((m) => ({ default: m.ChainOfThoughtDemo })));

const ToolCallTimelineDemo = bindDemo(() => import("@/registry/agents/tool-call-timeline/demo").then((m) => ({ default: m.ToolCallTimelineDemo })));

const BranchSwitcherDemo = bindDemo(() => import("@/registry/agents/branch-switcher/demo").then((m) => ({ default: m.BranchSwitcherDemo })));

const PromptSuggestionsDemo = bindDemo(() => import("@/registry/agents/prompt-suggestions/demo").then((m) => ({ default: m.PromptSuggestionsDemo })));

const McpServerCardDemo = bindDemo(() => import("@/registry/agents/mcp-server-card/demo").then((m) => ({ default: m.McpServerCardDemo })));

const MessageScrollerDemo = bindDemo(() => import("@/registry/agents/message-scroller/demo").then((m) => ({ default: m.MessageScrollerDemo })));

const VoiceNoteDemo = bindDemo(() => import("@/registry/agents/voice-note/demo").then((m) => ({ default: m.VoiceNoteDemo })));
const AgentWaitStatesDemo = bindDemo(() => import("@/registry/agents/agent-wait-states/demo").then((m) => ({ default: m.AgentWaitStatesDemo })));
const AssistantSidebarDemo = bindDemo(() => import("@/registry/agents/assistant-sidebar/demo").then((m) => ({ default: m.AssistantSidebarDemo })));
const ImageGenerationDemo = bindDemo(() => import("@/registry/agents/image-generation/demo").then((m) => ({ default: m.ImageGenerationDemo })));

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
    case "agent-wait-states":
      return (
        <AgentWaitStatesDemo
          phase={(values.phase as "auto" | "thinking" | "searching" | "calling" | "writing") ?? "auto"}
          transition={(values.transition as "swap" | "scramble" | "cascade") ?? "swap"}
          compact={compact}
        />
      );
    case "assistant-sidebar":
      return <AssistantSidebarDemo mode={(values.mode as "push" | "overlay") ?? "push"} compact={compact} />;
    case "image-generation":
      return <ImageGenerationDemo outcome={(values.outcome as "success" | "failure") ?? "success"} showSteps={values.showSteps !== false} compact={compact} />;
    default:
      return null;
  }
}
