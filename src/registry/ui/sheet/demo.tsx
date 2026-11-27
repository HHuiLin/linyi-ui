"use client";

import { PanelRightOpen } from "lucide-react";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetContentProps,
} from "./component";

export interface SheetDemoProps {
  side?: SheetContentProps["side"];
  showClose?: boolean;
  compact?: boolean;
}

export function SheetDemo({
  side = "right",
  showClose = true,
  compact = false,
}: SheetDemoProps) {
  return (
    <Sheet>
      <SheetTrigger className="ui-btn ui-btn-default h-control-md rounded-[8px] px-3.5 text-xs">
        <PanelRightOpen className="size-3.5 text-fg-secondary" aria-hidden="true" />
        <span>{compact ? "打开抽屉" : "展开属性抽屉"}</span>
      </SheetTrigger>
      <SheetContent side={side} showClose={showClose}>
        <SheetHeader>
          <SheetTitle>组件发布清单</SheetTitle>
          <SheetDescription>
            核对当前构建目标、主题依赖与静态导出路径后即可同步发布。
          </SheetDescription>
        </SheetHeader>
        <SheetBody>
          <div className="rounded-well border border-line bg-well p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-fg-secondary">主题依赖</span>
              <span className="font-mono-num text-fg">linyi-theme</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-fg-secondary">输出目录</span>
              <span className="font-mono-num text-fg">public/r/*.json</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-fg-secondary">交互状态</span>
              <span className="font-mono-num text-success">校验通过</span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-fg-secondary">
            抽屉面板适用于不打断主页面上下文的详情编辑、筛选配置与操作记录查看，移动端可切换为底部滑出形态。
          </p>
        </SheetBody>
        <SheetFooter>
          <SheetClose className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-3.5 text-xs">
            关闭
          </SheetClose>
          <SheetClose className="ui-btn ui-btn-solid h-control-sm rounded-[8px] px-3.5 text-xs">
            应用更改
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
