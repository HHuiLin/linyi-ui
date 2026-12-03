"use client";

import * as React from "react";
import { Archive, Copy, Pencil, Share2, Star, Trash2 } from "lucide-react";
import { OverflowActions, type OverflowActionItem } from "./component";

const PRIMARY: OverflowActionItem[] = [
  { id: "edit", label: "编辑", icon: <Pencil /> },
  { id: "share", label: "分享", icon: <Share2 /> },
  { id: "star", label: "收藏", icon: <Star /> },
];

const OVERFLOW: OverflowActionItem[] = [
  { id: "copy", label: "复制一份", icon: <Copy />, iconOnly: true },
  { id: "archive", label: "归档", icon: <Archive />, iconOnly: true },
  { id: "delete", label: "删除", icon: <Trash2 />, iconOnly: true },
];

export interface OverflowActionsDemoProps {
  autoCollapse?: boolean;
  size?: "sm" | "md";
  compact?: boolean;
}

export function OverflowActionsDemo({ autoCollapse = true, size = "md", compact = false }: OverflowActionsDemoProps) {
  const [last, setLast] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <OverflowActions
        primaryActions={PRIMARY}
        overflowActions={OVERFLOW}
        autoCollapse={autoCollapse}
        size={compact ? "sm" : size}
        aria-label="文档操作"
        onAction={(item) => setLast(typeof item.label === "string" ? item.label : item.id)}
        className="flex justify-center"
      />
      {!compact ? <p className="h-4 text-xs text-fg-muted">{last ? `刚才按了「${last}」` : "拖窄窗口，常驻操作会挪进更多"}</p> : null}
    </div>
  );
}
