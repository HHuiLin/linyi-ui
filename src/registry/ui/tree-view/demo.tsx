"use client";

import * as React from "react";
import { FileCode2, FileText, Folder, FolderOpen } from "lucide-react";
import { TreeView, type TreeNode, type TreeViewProps } from "./component";

type FileStatus = "modified" | "added" | undefined;

export interface TreeViewDemoProps {
  selectionMode?: TreeViewProps["selectionMode"];
  size?: TreeViewProps["size"];
  showBadges?: boolean;
  compact?: boolean;
}

const FILES: TreeNode<{ status?: FileStatus }>[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "src/app",
        label: "app",
        children: [
          { id: "src/app/layout.tsx", label: "layout.tsx" },
          { id: "src/app/page.tsx", label: "page.tsx", data: { status: "modified" } },
        ],
      },
      {
        id: "src/components",
        label: "components",
        children: [
          { id: "src/components/drawer.tsx", label: "drawer.tsx", data: { status: "added" } },
          { id: "src/components/tree-view.tsx", label: "tree-view.tsx", data: { status: "added" } },
          { id: "src/components/legacy-table.tsx", label: "legacy-table.tsx", disabled: true },
        ],
      },
      { id: "src/styles.css", label: "styles.css" },
    ],
  },
  { id: "readme", label: "README.md" },
  { id: "package", label: "package.json", data: { status: "modified" } },
];

const STATUS_LABEL: Record<NonNullable<FileStatus>, { text: string; className: string }> = {
  modified: { text: "M", className: "text-warning" },
  added: { text: "A", className: "text-success" },
};

export function TreeViewDemo({
  selectionMode = "single",
  size = "sm",
  showBadges = true,
  compact = false,
}: TreeViewDemoProps) {
  const [selected, setSelected] = React.useState<string[]>(["src/app/page.tsx"]);
  const [opened, setOpened] = React.useState("page.tsx");

  return (
    <div className="w-full max-w-[280px] rounded-well border border-line bg-surface p-1.5">
      <TreeView
        aria-label="项目文件"
        nodes={FILES}
        size={size}
        selectionMode={selectionMode}
        defaultExpandedIds={compact ? ["src"] : ["src", "src/app", "src/components"]}
        selectedIds={selected}
        onSelectedChange={setSelected}
        onActivate={(node) => setOpened(node.label)}
        renderIcon={(node, state) => {
          if (!state.isLeaf)
            return state.expanded ? <FolderOpen className="size-3.5" /> : <Folder className="size-3.5" />;
          return node.label.endsWith(".tsx") ? (
            <FileCode2 className="size-3.5" />
          ) : (
            <FileText className="size-3.5" />
          );
        }}
        renderBadge={(node) => {
          const status = showBadges ? node.data?.status : undefined;
          if (!status) return null;
          const s = STATUS_LABEL[status];
          return (
            <span className={`font-mono-num text-[10px] ${s.className}`} title={status === "added" ? "新增" : "已修改"}>
              {s.text}
            </span>
          );
        }}
      />
      {!compact && (
        <p className="mt-1.5 border-t border-line px-2 pt-1.5 font-mono-num text-[10px] text-fg-muted">
          已打开 {opened} · 选中 {selected.length} 项
        </p>
      )}
    </div>
  );
}
