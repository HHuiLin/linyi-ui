"use client";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Button, type ButtonProps } from "./component";

export interface ButtonDemoProps {
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  radius?: ButtonProps["radius"];
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function ButtonDemo({
  variant = "surface",
  size = "md",
  radius = "rect",
  loading = false,
  disabled = false,
  compact = false,
}: ButtonDemoProps) {
  const [count, setCount] = useState(0);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-2 p-2">
        <Button variant="surface" size="sm" onClick={() => setCount((c) => c + 1)}>
          <span>默认</span>
        </Button>
        <Button variant="dark" size="sm" onClick={() => setCount((c) => c + 1)}>
          <span>墨色</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCount((c) => c + 1)}>
          <span>计数 {count}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md flex flex-col items-center gap-6 py-4">
      <div className="w-full rounded-well border border-line bg-surface p-6 flex flex-col items-center gap-4">
        <Button
          variant={variant}
          size={size}
          radius={radius}
          loading={loading}
          disabled={disabled}
          onClick={() => setCount((c) => c + 1)}
        >
          <span>{loading ? "处理中" : "执行操作"}</span>
          {!loading && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
        </Button>
        <span className="font-mono-num text-[11px] text-fg-muted">
          已触发 {String(count).padStart(2, "0")} 次
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="surface" size="sm" radius={radius}>
          <span>默认</span>
        </Button>
        <Button variant="dark" size="sm" radius={radius}>
          <span>墨色</span>
        </Button>
        <Button variant="accent" size="sm" radius={radius}>
          <span>强调</span>
        </Button>
        <Button variant="clear" size="sm" radius={radius}>
          <span>描边</span>
        </Button>
        <Button variant="ghost" size="sm" radius={radius}>
          <span>轻量</span>
        </Button>
        <Button variant="danger" size="sm" radius={radius}>
          <span>删除</span>
        </Button>
        <Button
          variant="clear"
          size="sm"
          radius={radius}
          render={<a href="#button-link-demo" onClick={(e) => e.preventDefault()} />}
        >
          <span>链接多态</span>
        </Button>
        <Button variant="ghost" size="icon-sm" radius={radius} aria-label="新增">
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
