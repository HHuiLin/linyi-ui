"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Lock } from "lucide-react";
import { cn } from "@/lib/cn";

export const deviceMockupVariants = cva("relative overflow-hidden text-fg", {
  variants: {
    variant: {
      browser: "w-full rounded-[14px] border border-line-strong bg-surface shadow-panel",
      mobile: "aspect-[9/19.5] w-[260px] max-w-full rounded-[40px] border border-line-strong bg-inverse p-2.5 shadow-panel",
      terminal: "w-full rounded-[12px] border border-line-strong bg-inverse text-fg-inverse shadow-panel",
    },
  },
  defaultVariants: { variant: "browser" },
});

export interface DeviceMockupProps
  extends Omit<React.ComponentPropsWithRef<"figure">, "title">,
    VariantProps<typeof deviceMockupVariants> {
  /** 窗口标题，浏览器与终端显示在顶栏 */
  title?: string;
  /** 浏览器地址栏内容 */
  url?: string;
  /** 屏幕区域的类名 */
  screenClassName?: string;
  /** 读屏说明，默认按样机类型生成 */
  label?: string;
}

function Lights() {
  return (
    <span aria-hidden="true" className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-pill bg-danger/70" />
      <span className="size-2.5 rounded-pill bg-warning/70" />
      <span className="size-2.5 rounded-pill bg-success/70" />
    </span>
  );
}

/** 设备展示样机：浏览器、手机与终端三种外框，屏幕区域放任意内容 */
export function DeviceMockup({
  variant = "browser",
  title,
  url,
  label,
  screenClassName,
  className,
  children,
  ...props
}: DeviceMockupProps) {
  const fallbackLabel = variant === "mobile" ? "手机界面预览" : variant === "terminal" ? "终端预览" : "浏览器窗口预览";

  return (
    <figure aria-label={label ?? title ?? fallbackLabel} className={cn(deviceMockupVariants({ variant }), className)} {...props}>
      {variant === "browser" && (
        <div className="flex h-9 items-center gap-3 border-b border-line bg-well px-3">
          <Lights />
          <div className="mx-auto flex h-6 min-w-0 max-w-[60%] flex-1 items-center justify-center gap-1.5 rounded-[7px] border border-line bg-surface px-2.5 text-[11px] text-fg-muted">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate font-mono-num">{url ?? title ?? "localhost:3000"}</span>
          </div>
          <span aria-hidden="true" className="w-[42px]" />
        </div>
      )}
      {variant === "terminal" && (
        <div className="flex h-8 items-center gap-3 border-b border-[color-mix(in_oklab,currentColor_14%,transparent)] px-3">
          <Lights />
          <span className="flex-1 truncate text-center font-mono-num text-[11px] opacity-60">{title ?? "zsh"}</span>
          <span aria-hidden="true" className="w-[42px]" />
        </div>
      )}
      {variant === "mobile" ? (
        <div className={cn("relative h-full w-full overflow-hidden rounded-[30px] bg-surface", screenClassName)}>
          <span
            aria-hidden="true"
            className="absolute top-2 left-1/2 z-[1] h-5 w-20 -translate-x-1/2 rounded-pill bg-inverse"
          />
          <div className="h-full w-full overflow-hidden pt-9">{children}</div>
        </div>
      ) : (
        <div className={cn(variant === "terminal" ? "p-4 font-mono-num text-xs leading-relaxed" : "", screenClassName)}>
          {children}
        </div>
      )}
    </figure>
  );
}
