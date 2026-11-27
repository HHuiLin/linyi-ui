"use client";

import * as React from "react";
import { Check, Copy, KeyRound, Settings, Users } from "lucide-react";
import { cn } from "@/lib/cn";

type SettingsTab = "general" | "keys" | "members";

export interface SettingsPanelProps {
  compact?: boolean;
  className?: string;
}

export function SettingsPanel({ compact = false, className }: SettingsPanelProps) {
  const [tab, setTab] = React.useState<SettingsTab>("general");
  const [workspaceName, setWorkspaceName] = React.useState("Linyi Studio");
  const [autoDeploy, setAutoDeploy] = React.useState(true);
  const [auditLog, setAuditLog] = React.useState(true);
  const [copiedKey, setCopiedKey] = React.useState(false);

  const apiKey = "ly_live_98a4f2c1e0b7d39f";

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
    } catch {
      // ignore
    }
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1400);
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-fg">工作区设置</span>
          <span className="font-mono-num text-fg-muted">3 分类</span>
        </div>
        <div className="flex items-center justify-between rounded-[8px] border border-line-well bg-surface-2 px-2.5 py-1.5 text-[10px]">
          <span className="text-fg-secondary">自动构建</span>
          <span className="h-2.5 w-5 rounded-full bg-accent inline-block" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-2xl rounded-panel border border-line bg-surface overflow-hidden grid grid-cols-1 sm:grid-cols-12", className)}>
      <aside className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-line p-3 space-y-1 bg-surface-2">
        {(
          [
            { id: "general", label: "常规", icon: Settings },
            { id: "keys", label: "访问密钥", icon: KeyRound },
            { id: "members", label: "成员席位", icon: Users },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "w-full min-h-[36px] px-3 rounded-[10px] flex items-center gap-2 text-xs cursor-pointer transition-colors",
                active
                  ? "bg-surface border border-line font-medium text-fg shadow-panel"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <div className="sm:col-span-8 p-5 space-y-4">
        {tab === "general" && (
          <>
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-fg">工作区名称</span>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="w-full h-9 rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none focus:border-accent"
              />
            </label>

            <div className="space-y-2.5 pt-2 border-t border-line">
              <button
                type="button"
                role="switch"
                aria-checked={autoDeploy}
                onClick={() => setAutoDeploy((v) => !v)}
                className="w-full flex items-center justify-between text-xs cursor-pointer"
              >
                <span className="text-fg">提交后自动重建 Registry</span>
                <span className="lg-switch pointer-events-none" data-on={String(autoDeploy)}>
                  <span className="lg-switch-thumb" />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={auditLog}
                onClick={() => setAuditLog((v) => !v)}
                className="w-full flex items-center justify-between text-xs cursor-pointer"
              >
                <span className="text-fg">记录 CLI 安装审计日志</span>
                <span className="lg-switch pointer-events-none" data-on={String(auditLog)}>
                  <span className="lg-switch-thumb" />
                </span>
              </button>
            </div>
          </>
        )}

        {tab === "keys" && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-fg">私有 Registry Token</div>
            <div className="rounded-well border border-line-well bg-well p-3 flex items-center justify-between gap-2">
              <code className="font-mono-num text-xs text-fg truncate">
                ly_live_••••••••e0b7d39f
              </code>
              <button
                type="button"
                onClick={copyKey}
                className="ui-btn ui-btn-solid h-8 px-3 text-[11px] flex-shrink-0"
              >
                {copiedKey ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedKey ? "已复制" : "复制"}</span>
              </button>
            </div>
          </div>
        )}

        {tab === "members" && (
          <div className="space-y-2">
            {[
              { name: "林一", role: "所有者", seat: "已分配" },
              { name: "陈澈", role: "前端研发", seat: "已分配" },
              { name: "周明", role: "设计系统", seat: "已分配" },
            ].map((m) => (
              <div
                key={m.name}
                className="rounded-[10px] border border-line-well bg-surface-2 px-3 py-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-medium text-fg">{m.name}</span>
                  <span className="ml-2 text-[11px] text-fg-muted">{m.role}</span>
                </div>
                <span className="font-mono-num text-[10px] text-success">{m.seat}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
