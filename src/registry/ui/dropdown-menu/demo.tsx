"use client";

import { useState } from "react";
import { ChevronDown, Copy, Download, Trash2 } from "lucide-react";
import { Button } from "@/registry/ui/button/component";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./component";

export interface DropdownMenuDemoProps {
  align?: "start" | "center" | "end";
  compact?: boolean;
}

export function DropdownMenuDemo({ align = "start", compact = false }: DropdownMenuDemoProps) {
  const [lastAction, setLastAction] = useState("等待操作");
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="clear" size={compact ? "sm" : "md"}>
              <span>组件操作</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align={align}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>常用操作</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setLastAction("已复制源码")}>
              <span className="flex items-center gap-2">
                <Copy className="w-3.5 h-3.5 text-fg-secondary" />
                <span>复制源码</span>
              </span>
              <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLastAction("已导出 JSON")}>
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5 text-fg-secondary" />
                <span>导出配置</span>
              </span>
              <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
            显示参考网格
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem destructive onClick={() => setLastAction("已移除实例")}>
            <span className="flex items-center gap-2">
              <Trash2 className="w-3.5 h-3.5" />
              <span>删除项目</span>
            </span>
            <DropdownMenuShortcut>⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          状态：{lastAction} · 网格{showGrid ? "开" : "关"}
        </span>
      )}
    </div>
  );
}
