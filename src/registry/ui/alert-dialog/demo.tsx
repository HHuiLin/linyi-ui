"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  type AlertDialogActionProps,
  type AlertDialogContentProps,
} from "./component";

export interface AlertDialogDemoProps {
  intent?: AlertDialogActionProps["intent"];
  size?: AlertDialogContentProps["size"];
  compact?: boolean;
}

export function AlertDialogDemo({
  intent = "danger",
  size = "sm",
  compact = false,
}: AlertDialogDemoProps) {
  const [status, setStatus] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger className="ui-btn ui-btn-danger h-control-md rounded-[8px] px-3.5 text-xs">
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>{compact ? "清空缓存" : "删除环境快照"}</span>
        </AlertDialogTrigger>
        <AlertDialogContent size={size}>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除该环境快照？</AlertDialogTitle>
            <AlertDialogDescription>
              删除后将移除快照 v2.4.1 的全部历史记录与配置索引，该操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus onClick={() => setStatus("已取消操作")}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction
              intent={intent}
              onClick={() => setStatus("已确认删除快照 v2.4.1")}
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {!compact && status && (
        <p className="font-mono-num text-[11px] text-fg-muted" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
