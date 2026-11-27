"use client";

import * as React from "react";
import { ShieldCheck, AlertCircle, RotateCcw, ClipboardPaste } from "lucide-react";
import { OtpInput } from "./component";
import { cn } from "@/lib/cn";

export interface OtpInputDemoProps {
  length?: number | string;
  disabled?: boolean;
  compact?: boolean;
}

export function OtpInputDemo({
  length = 6,
  disabled = false,
  compact = false,
}: OtpInputDemoProps) {
  const safeLength = Number(length) === 4 ? 4 : 6;
  const expectedCode = safeLength === 4 ? "4829" : "482916";

  const [code, setCode] = React.useState(safeLength === 4 ? "48" : "482");
  const [status, setStatus] = React.useState<"idle" | "verified" | "error">("idle");

  React.useEffect(() => {
    setCode(safeLength === 4 ? "48" : "482");
    setStatus("idle");
  }, [safeLength]);

  const handleChange = (next: string) => {
    setCode(next);
    if (next.length < safeLength) {
      setStatus("idle");
    }
  };

  const handleComplete = (full: string) => {
    setStatus(full === expectedCode ? "verified" : "error");
  };

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <OtpInput
          length={safeLength}
          value={code}
          onChange={handleChange}
          onComplete={handleComplete}
          disabled={disabled}
          invalid={status === "error"}
          compact
        />
        <span
          className={cn(
            "font-mono-num text-[10px]",
            status === "verified"
              ? "text-success"
              : status === "error"
                ? "text-danger"
                : "text-fg-muted"
          )}
        >
          {status === "verified"
            ? "校验通过"
            : status === "error"
              ? `示例码：${expectedCode}`
              : `输入或粘贴 ${safeLength} 位数字`}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-panel border border-line bg-surface p-6 shadow-panel">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-fg">安全验证</h3>
          <p className="mt-1 text-xs text-fg-secondary">
            请输入 {safeLength} 位一次性验证码，支持直接粘贴整段数字。
          </p>
        </div>
        <span className="rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 font-mono-num text-[10px] text-fg-muted">
          示例 {expectedCode}
        </span>
      </div>

      <div className="mt-6 flex justify-center">
        <OtpInput
          length={safeLength}
          value={code}
          onChange={handleChange}
          onComplete={handleComplete}
          disabled={disabled}
          invalid={status === "error"}
        />
      </div>

      {/* Verification Feedback */}
      <div className="mt-5 flex min-h-[34px] items-center justify-center">
        {status === "verified" ? (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-pill border border-success-border bg-success-soft px-3 py-1 text-xs font-medium text-success"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>校验通过，身份验证已完成</span>
          </div>
        ) : status === "error" ? (
          <div
            role="alert"
            className="inline-flex items-center gap-1.5 rounded-pill border border-danger-border bg-danger-soft px-3 py-1 text-xs font-medium text-danger"
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>验证码不匹配，可尝试填入 {expectedCode}</span>
          </div>
        ) : (
          <span className="font-mono-num text-[11px] text-fg-muted">
            已输入 {code.length} / {safeLength} 位
          </span>
        )}
      </div>

      {/* Helper Actions */}
      <div className="mt-5 flex items-center justify-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setCode(expectedCode);
            setStatus("verified");
          }}
          className="inline-flex h-control-sm cursor-pointer items-center gap-1.5 rounded-pill border border-line-strong bg-surface-2 px-3.5 text-xs font-medium text-fg transition-colors hover:bg-well disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ClipboardPaste className="h-3.5 w-3.5 text-accent" />
          <span>填入示例码</span>
        </button>
        <button
          type="button"
          disabled={disabled || code.length === 0}
          onClick={() => {
            setCode("");
            setStatus("idle");
          }}
          className="inline-flex h-control-sm cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 text-xs text-fg-secondary transition-colors hover:border-line-strong hover:text-fg disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>清空</span>
        </button>
      </div>
    </div>
  );
}
