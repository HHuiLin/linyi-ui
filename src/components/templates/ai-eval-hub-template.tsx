"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CreditCard, GitBranch, Library, MessageSquare, Table2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";
import { AgentChatShellDemo } from "@/registry/blocks/agent-chat-shell/demo";
import { AppShellSidebar, type ShellNavGroup } from "@/registry/blocks/app-shell-sidebar/component";
import { BillingSubscriptionBlockDemo } from "@/registry/blocks/billing-subscription-block/demo";
import { EvalBenchmarkMatrixDemo } from "@/registry/blocks/eval-benchmark-matrix/demo";
import { KnowledgeBaseManagerDemo } from "@/registry/blocks/knowledge-base-manager/demo";
import { WorkflowNodeCanvasDemo } from "@/registry/blocks/workflow-node-canvas/demo";

const WORKSPACES = [
  { id: "review", name: "青简评测", description: "知识库与模型对比" },
  { id: "archive", name: "图录归档", description: "只读副本" },
];

type ViewId = "chat" | "knowledge" | "eval" | "workflow" | "billing";

const NAV: ShellNavGroup[] = [
  {
    id: "work",
    label: "工作",
    items: [
      { id: "chat", label: "对话", icon: <MessageSquare /> },
      { id: "knowledge", label: "知识库", icon: <Library /> },
      { id: "eval", label: "评测", icon: <Table2 /> },
      { id: "workflow", label: "工作流", icon: <GitBranch /> },
    ],
  },
  {
    id: "account",
    label: "账户",
    items: [{ id: "billing", label: "账单", icon: <CreditCard /> }],
  },
];

const VIEW_LABEL: Record<ViewId, string> = {
  chat: "对话",
  knowledge: "知识库",
  eval: "评测",
  workflow: "工作流",
  billing: "账单",
};

function isViewId(id: string): id is ViewId {
  return id in VIEW_LABEL;
}

export function AiEvalHubTemplate({ embedded }: { embedded?: boolean }) {
  const [workspaceId, setWorkspaceId] = useState(WORKSPACES[0].id);
  const [view, setView] = useState<ViewId>("chat");
  const [searchNote, setSearchNote] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const workspace = WORKSPACES.find((item) => item.id === workspaceId) ?? WORKSPACES[0];
  const skipEnter = useRef(true);
  const viewEnter = skipEnter.current ? false : { opacity: 0 };
  if (skipEnter.current) skipEnter.current = false;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const openSearch = () => {
    setSearchNote("搜索留在当前视图");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearchNote(""), 1600);
  };

  return (
    <div className={cn("min-w-0 overflow-hidden bg-canvas", embedded ? "h-[460px]" : "h-[720px]")}>
      <AppShellSidebar
        className="h-full"
        workspaces={WORKSPACES}
        workspaceId={workspaceId}
        onWorkspaceChange={setWorkspaceId}
        navGroups={NAV}
        activeItemId={view}
        onNavigate={(item) => {
          if (!isViewId(item.id)) return;
          setView(item.id);
        }}
        breadcrumbs={[{ label: workspace.name }, { label: VIEW_LABEL[view] }]}
        onSearchOpen={openSearch}
        searchPlaceholder="搜索会话与文档"
        user={{ name: "编辑", email: "editor@qingjian.example" }}
      >
        <motion.div
          key={view}
          data-eval-panel=""
          initial={viewEnter}
          animate={{ opacity: 1 }}
          transition={EASE_OUT}
          className="min-w-0 space-y-3 p-3"
        >
          {searchNote && (
            <p role="status" className="font-mono-num text-xs text-accent">
              {searchNote}
            </p>
          )}
          {view === "chat" ? <AgentChatShellDemo /> : null}
          {view === "knowledge" ? <KnowledgeBaseManagerDemo /> : null}
          {view === "eval" ? <EvalBenchmarkMatrixDemo /> : null}
          {view === "workflow" ? <WorkflowNodeCanvasDemo /> : null}
          {view === "billing" ? <BillingSubscriptionBlockDemo /> : null}
        </motion.div>
      </AppShellSidebar>
    </div>
  );
}
