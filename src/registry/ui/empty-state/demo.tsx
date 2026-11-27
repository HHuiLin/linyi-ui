"use client";

import { useState } from "react";
import { Inbox } from "lucide-react";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
  type EmptyStateProps,
} from "./component";

export interface EmptyStateDemoProps {
  variant?: EmptyStateProps["variant"];
  size?: EmptyStateProps["size"];
  compact?: boolean;
}

export function EmptyStateDemo({
  variant = "well",
  size = "md",
  compact = false,
}: EmptyStateDemoProps) {
  const [notice, setNotice] = useState<string | null>(null);

  if (compact) {
    return (
      <EmptyState variant="well" size="sm" className="max-w-[230px]">
        <EmptyStateIcon className="size-8">
          <Inbox className="size-4" />
        </EmptyStateIcon>
        <EmptyStateTitle className="text-xs">暂无匹配记录</EmptyStateTitle>
        <EmptyStateDescription className="text-[11px]">
          调整筛选条件或新建一条配置。
        </EmptyStateDescription>
      </EmptyState>
    );
  }

  return (
    <div className="w-full max-w-md space-y-2">
      <EmptyState variant={variant} size={size}>
        <EmptyStateIcon>
          <Inbox className="size-4" />
        </EmptyStateIcon>
        <EmptyStateTitle>暂无可展示的组件记录</EmptyStateTitle>
        <EmptyStateDescription>
          当前筛选条件下未匹配到数据，可重置筛选条件或直接创建第一条配置。
        </EmptyStateDescription>
        <EmptyStateActions>
          <button
            type="button"
            onClick={() => setNotice("已重置筛选条件")}
            className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-3.5 text-xs"
          >
            重置筛选
          </button>
          <button
            type="button"
            onClick={() => setNotice("已打开新建配置流程")}
            className="ui-btn ui-btn-solid h-control-sm rounded-[8px] px-3.5 text-xs"
          >
            新建配置
          </button>
        </EmptyStateActions>
      </EmptyState>

      {notice && (
        <p
          className="text-center font-mono-num text-[11px] text-fg-muted"
          role="status"
        >
          {notice}
        </p>
      )}
    </div>
  );
}
