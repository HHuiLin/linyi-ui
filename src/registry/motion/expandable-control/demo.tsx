"use client";

import * as React from "react";
import { Bell, Filter, Share2, X } from "lucide-react";
import { ExpandableControl } from "./component";

const TAGS = ["设计规范", "动效", "无障碍"];

export interface ExpandableControlDemoProps {
  collapseOnAction?: boolean;
  compact?: boolean;
}

export function ExpandableControlDemo({ collapseOnAction = true, compact = false }: ExpandableControlDemoProps) {
  const [tags, setTags] = React.useState(TAGS);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-2">
        <ExpandableControl icon={<Bell />} label="通知" />
        <ExpandableControl icon={<Filter />} label="筛选" />
        {!compact ? <ExpandableControl icon={<Share2 />} label="分享" /> : null}
      </div>
      <div className="flex min-h-control-md flex-wrap items-center justify-center gap-2">
        {tags.map((tag) => (
          <ExpandableControl
            key={tag}
            variant="chip"
            label={tag}
            actionIcon={<X />}
            actionLabel={`移除${tag}`}
            actionAnnouncement={`已移除${tag}`}
            collapseOnAction={collapseOnAction}
            onAction={() => setTags((list) => list.filter((item) => item !== tag))}
          />
        ))}
        {tags.length === 0 ? (
          <button type="button" className="text-xs text-fg-muted underline-offset-4 hover:underline" onClick={() => setTags(TAGS)}>
            恢复标签
          </button>
        ) : null}
      </div>
    </div>
  );
}
