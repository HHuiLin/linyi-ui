"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "./component";

export interface PopoverDemoProps {
  side?: PopoverContentProps["side"];
  showArrow?: boolean;
  compact?: boolean;
}

export function PopoverDemo({
  side = "bottom",
  showArrow = true,
  compact = false,
}: PopoverDemoProps) {
  const [density, setDensity] = useState<"compact" | "default" | "comfortable">(
    "default"
  );

  return (
    <Popover>
      <PopoverTrigger className="ui-btn ui-btn-default h-control-md rounded-[8px] px-3.5 text-xs">
        <SlidersHorizontal className="size-3.5 text-fg-secondary" aria-hidden="true" />
        <span>{compact ? "视图设置" : "打开视图参数"}</span>
      </PopoverTrigger>
      <PopoverContent side={side} showArrow={showArrow} size={compact ? "sm" : "md"}>
        <PopoverTitle>视图信息密度</PopoverTitle>
        <PopoverDescription>
          切换控件高度与表格行距，实时适配数据面板与阅读视图。
        </PopoverDescription>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "compact", label: "紧凑" },
              { id: "default", label: "标准" },
              { id: "comfortable", label: "宽松" },
            ] as const
          ).map((item) => {
            const active = density === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDensity(item.id)}
                className={
                  active
                    ? "h-8 rounded-[8px] border border-accent bg-accent-soft text-xs font-medium text-accent cursor-pointer"
                    : "h-8 rounded-[8px] border border-line bg-well text-xs text-fg-secondary hover:text-fg cursor-pointer transition-colors"
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-end border-t border-line pt-2.5">
          <PopoverClose className="ui-btn ui-btn-solid h-7 rounded-[7px] px-3 text-[11px]">
            完成
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
