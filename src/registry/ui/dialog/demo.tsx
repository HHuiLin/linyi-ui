"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button/component";
import { Input } from "@/registry/ui/input/component";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./component";

export interface DialogDemoProps {
  showClose?: boolean;
  compact?: boolean;
}

export function DialogDemo({ showClose = true, compact = false }: DialogDemoProps) {
  const [name, setName] = useState("linyi-design-system");
  const [savedName, setSavedName] = useState("linyi-design-system");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button variant={compact ? "clear" : "dark"} size={compact ? "sm" : "md"}>
              <span>打开对话框</span>
            </Button>
          }
        />
        <DialogContent showClose={showClose}>
          <DialogHeader>
            <DialogTitle>修改项目名称</DialogTitle>
            <DialogDescription>
              更新后将同步应用到组件注册表与 CLI 配置文件中。
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-1.5">
            <label htmlFor="dialog-project-name" className="block text-xs font-medium text-fg">
              名称
            </label>
            <Input
              id="dialog-project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入项目名称"
            />
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button variant="surface" size="sm">
                  <span>取消</span>
                </Button>
              }
            />
            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setSavedName(name.trim() || savedName);
                setOpen(false);
              }}
            >
              <span>保存更改</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">当前：{savedName}</span>
      )}
    </div>
  );
}
