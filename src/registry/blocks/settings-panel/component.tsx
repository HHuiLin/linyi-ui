"use client";

import * as React from "react";
import { Check, Copy, KeyRound, RefreshCw, Settings, Users } from "lucide-react";
import { cn } from "@/lib/cn";

export type SettingsTab = "general" | "keys" | "members";

export interface SettingsToggleItem {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
}

export interface SettingsMember {
  id?: string;
  name: string;
  role: string;
  seat: string;
}

export interface SettingsPanelProps {
  tab?: SettingsTab;
  defaultTab?: SettingsTab;
  onTabChange?: (tab: SettingsTab) => void;
  workspaceName?: string;
  defaultWorkspaceName?: string;
  onWorkspaceNameChange?: (name: string) => void;
  toggles?: SettingsToggleItem[];
  onToggleChange?: (id: string, checked: boolean) => void;
  apiKey?: string;
  maskedApiKey?: string;
  onCopyKey?: (key: string) => void;
  onRotateKey?: () => void;
  members?: SettingsMember[];
  onSave?: (payload: { workspaceName: string; toggles: Record<string, boolean> }) => void;
  compact?: boolean;
  className?: string;
}

const DEFAULT_TOGGLES: SettingsToggleItem[] = [
  { id: "autoDeploy", label: "提交后自动重建 Registry", checked: true },
  { id: "auditLog", label: "记录 CLI 安装审计日志", checked: true },
];

const DEFAULT_MEMBERS: SettingsMember[] = [
  { id: "m-1", name: "林一", role: "所有者", seat: "已分配" },
  { id: "m-2", name: "陈澈", role: "前端研发", seat: "已分配" },
  { id: "m-3", name: "周明", role: "设计系统", seat: "已分配" },
];

function maskSecret(key: string): string {
  if (key.length <= 12) return "••••••••";
  return `${key.slice(0, 8)}••••••••${key.slice(-8)}`;
}

export function SettingsPanel({
  tab: controlledTab,
  defaultTab = "general",
  onTabChange,
  workspaceName: controlledName,
  defaultWorkspaceName = "Linyi Studio",
  onWorkspaceNameChange,
  toggles: controlledToggles,
  onToggleChange,
  apiKey = "ly_live_98a4f2c1e0b7d39f",
  maskedApiKey,
  onCopyKey,
  onRotateKey,
  members = DEFAULT_MEMBERS,
  onSave,
  compact = false,
  className,
}: SettingsPanelProps) {
  const [internalTab, setInternalTab] = React.useState<SettingsTab>(defaultTab);
  const [internalName, setInternalName] = React.useState(defaultWorkspaceName);
  const [internalToggles, setInternalToggles] = React.useState<SettingsToggleItem[]>(DEFAULT_TOGGLES);
  const [copiedKey, setCopiedKey] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const tab = controlledTab ?? internalTab;
  const workspaceName = controlledName ?? internalName;
  const toggles = controlledToggles ?? internalToggles;

  const handleTabChange = (next: SettingsTab) => {
    if (controlledTab === undefined) setInternalTab(next);
    onTabChange?.(next);
  };

  const handleNameChange = (next: string) => {
    if (controlledName === undefined) setInternalName(next);
    onWorkspaceNameChange?.(next);
  };

  const handleToggle = (id: string) => {
    const target = toggles.find((item) => item.id === id);
    if (!target) return;
    const nextChecked = !target.checked;
    if (controlledToggles === undefined) {
      setInternalToggles((prev) =>
        prev.map((item) => (item.id === id ? { ...item, checked: nextChecked } : item))
      );
    }
    onToggleChange?.(id, nextChecked);
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
    } catch {
      // ignore clipboard errors in restricted environments
    }
    onCopyKey?.(apiKey);
    setCopiedKey(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(false), 1400);
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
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
    <div
      className={cn(
        "w-full max-w-2xl rounded-panel border border-line bg-surface overflow-hidden grid grid-cols-1 sm:grid-cols-12",
        className
      )}
    >
      <aside
        role="tablist"
        aria-label="设置分类"
        className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-line p-3 flex sm:flex-col gap-1 overflow-x-auto bg-surface-2"
      >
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
              role="tab"
              aria-selected={active}
              onClick={() => handleTabChange(item.id)}
              className={cn(
                "sm:w-full flex-shrink-0 min-h-[36px] px-3 rounded-[10px] flex items-center gap-2 text-xs cursor-pointer transition-colors",
                active
                  ? "bg-surface border border-line font-medium text-fg shadow-panel"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <div className="sm:col-span-8 p-5 space-y-4" role="tabpanel">
        {tab === "general" && (
          <>
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-fg">工作区名称</span>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full h-9 rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
              />
            </label>

            <div className="space-y-2.5 pt-2 border-t border-line">
              {toggles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="switch"
                  aria-checked={item.checked}
                  onClick={() => handleToggle(item.id)}
                  className="w-full min-h-[36px] flex items-center justify-between gap-3 text-left text-xs cursor-pointer rounded-[8px] px-1 -mx-1 transition-colors hover:bg-surface-hover"
                >
                  <span className="min-w-0">
                    <span className="block text-fg">{item.label}</span>
                    {item.description && (
                      <span className="block text-[11px] text-fg-muted">{item.description}</span>
                    )}
                  </span>
                  <span
                    className="lg-switch pointer-events-none flex-shrink-0"
                    data-on={String(item.checked)}
                  >
                    <span className="lg-switch-thumb" />
                  </span>
                </button>
              ))}
            </div>

            {onSave && (
              <div className="pt-2 border-t border-line flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onSave({
                      workspaceName,
                      toggles: Object.fromEntries(toggles.map((t) => [t.id, t.checked])),
                    })
                  }
                  className="ui-btn ui-btn-solid h-control-sm px-4 text-xs"
                >
                  保存更改
                </button>
              </div>
            )}
          </>
        )}

        {tab === "keys" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-fg">私有 Registry Token</div>
              {onRotateKey && (
                <button
                  type="button"
                  onClick={onRotateKey}
                  className="ui-btn ui-btn-ghost h-7 px-2.5 text-[11px]"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>轮换密钥</span>
                </button>
              )}
            </div>
            <div className="rounded-well border border-line-well bg-well p-3 flex items-center justify-between gap-2">
              <code className="font-mono-num text-xs text-fg truncate">
                {maskedApiKey ?? maskSecret(apiKey)}
              </code>
              <button
                type="button"
                onClick={copyKey}
                className="ui-btn ui-btn-solid h-8 px-3 text-[11px] flex-shrink-0"
              >
                {copiedKey ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{copiedKey ? "已复制" : "复制"}</span>
              </button>
            </div>
          </div>
        )}

        {tab === "members" && (
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id ?? m.name}
                className="rounded-[10px] border border-line-well bg-surface-2 px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-medium text-fg">{m.name}</span>
                  <span className="ml-2 text-[11px] text-fg-muted">{m.role}</span>
                </div>
                <span className="font-mono-num text-[10px] text-success flex-shrink-0">
                  {m.seat}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
