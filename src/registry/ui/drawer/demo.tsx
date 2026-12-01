"use client";

import * as React from "react";
import { ListFilter } from "lucide-react";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./component";

export interface DrawerDemoProps {
  lowSnap?: number;
  dismissible?: boolean;
  compact?: boolean;
}

const FILTERS = [
  { id: "status", label: "只看进行中的任务", hint: "隐藏已归档与已完成" },
  { id: "mine", label: "只看分配给我的", hint: "按负责人筛选" },
  { id: "overdue", label: "逾期置顶", hint: "超过截止日期的排在最前" },
  { id: "comments", label: "包含未读评论", hint: "有新评论时显示红点" },
];

export function DrawerDemo({ lowSnap = 0.45, dismissible = true, compact = false }: DrawerDemoProps) {
  const [snap, setSnap] = React.useState(lowSnap);
  const [checked, setChecked] = React.useState<string[]>(["status"]);
  const snapPoints = React.useMemo(() => [lowSnap, 0.9], [lowSnap]);

  return (
    <div className="flex flex-col items-center gap-2">
      <Drawer
        snapPoints={snapPoints}
        defaultSnapPoint={lowSnap}
        dismissible={dismissible}
        onSnapPointChange={setSnap}
        onOpenChange={(open) => open && setSnap(lowSnap)}
      >
        <DrawerTrigger className="ui-btn ui-btn-default h-control-md rounded-[8px] px-3.5 text-xs">
          <ListFilter className="size-3.5 text-fg-secondary" aria-hidden="true" />
          <span>{compact ? "打开筛选" : "打开任务筛选"}</span>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>任务筛选</DrawerTitle>
            <DrawerDescription>
              拖动把手或头部在两个高度之间切换，{dismissible ? "继续下拉可关闭。" : "下拉不会关闭，用按钮或 Esc 关闭。"}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <ul className="space-y-2">
              {FILTERS.map((item) => {
                const on = checked.includes(item.id);
                return (
                  <li key={item.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-well border border-line bg-well p-3 text-xs">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-3.5 accent-[var(--accent)]"
                        checked={on}
                        onChange={() =>
                          setChecked((prev) =>
                            on ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                          )
                        }
                      />
                      <span className="space-y-0.5">
                        <span className="block text-fg">{item.label}</span>
                        <span className="block text-fg-muted">{item.hint}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-3.5 text-xs">
              取消
            </DrawerClose>
            <DrawerClose className="ui-btn ui-btn-solid h-control-sm rounded-[8px] px-3.5 text-xs">
              应用 {checked.length} 项
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <span className="font-mono-num text-[10px] text-fg-muted">当前档位 {Math.round(snap * 100)}%</span>
    </div>
  );
}
