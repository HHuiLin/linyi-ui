"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./component";

export interface ContextMenuDemoProps {
  compact?: boolean;
}

export function ContextMenuDemo({ compact = false }: ContextMenuDemoProps) {
  const [showGrid, setShowGrid] = useState(true);
  const [preset, setPreset] = useState("xuan");
  const [lastAction, setLastAction] = useState("在画布区域右键打开菜单");

  return (
    <div className="w-full max-w-sm space-y-2">
      <ContextMenu>
        <ContextMenuTrigger
          className={
            compact
              ? "flex h-24 w-full items-center justify-center rounded-well border border-dashed border-line-strong bg-well/70 px-4 text-center text-xs text-fg-secondary select-none"
              : "flex h-36 w-full flex-col items-center justify-center gap-1 rounded-well border border-dashed border-line-strong bg-well/70 px-4 text-center select-none"
          }
        >
          <span className="text-xs font-medium text-fg">右键点击此处</span>
          {!compact && (
            <span className="text-[11px] text-fg-muted">
              支持子菜单、复选开关、单选切换与键盘方向键导航
            </span>
          )}
        </ContextMenuTrigger>

        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>画布操作</ContextMenuLabel>
            <ContextMenuItem onClick={() => setLastAction("已复制当前节点")}>
              <span>复制节点</span>
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => setLastAction("已创建副本")}>
              <span>创建副本</span>
              <ContextMenuShortcut>⌘D</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuSub>
            <ContextMenuSubTrigger>导出格式</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem onClick={() => setLastAction("已导出 TSX 源码")}>
                TSX 组件源码
              </ContextMenuItem>
              <ContextMenuItem onClick={() => setLastAction("已导出 Registry JSON")}>
                Registry JSON
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>

          <ContextMenuSeparator />

          <ContextMenuCheckboxItem
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            显示参考网格
          </ContextMenuCheckboxItem>

          <ContextMenuSeparator />

          <ContextMenuGroup>
            <ContextMenuLabel>表面预设</ContextMenuLabel>
            <ContextMenuRadioGroup value={preset} onValueChange={setPreset}>
              <ContextMenuRadioItem value="xuan">东方素宣</ContextMenuRadioItem>
              <ContextMenuRadioItem value="obsidian">端砚黑漆</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuGroup>

          <ContextMenuSeparator />

          <ContextMenuItem
            destructive
            onClick={() => setLastAction("已移入回收站")}
          >
            <span>删除画布项</span>
            <ContextMenuShortcut>⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {!compact && (
        <p className="font-mono-num text-[11px] text-fg-muted" role="status">
          状态：{lastAction} · 网格{showGrid ? "开启" : "关闭"} · 预设 {preset}
        </p>
      )}
    </div>
  );
}
