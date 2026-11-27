"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  ListTodo,
  Settings,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AgentKanban } from "@/registry/agents/agent-kanban/component";
import { AuthCard } from "@/registry/blocks/auth-card/component";
import { BentoMetrics } from "@/registry/blocks/bento-metrics/component";
import { SettingsPanel } from "@/registry/blocks/settings-panel/component";

export function SaasConsoleTemplate({ embedded }: { embedded?: boolean }) {
  const [nav, setNav] = useState<"overview" | "tasks" | "settings" | "auth">("overview");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] bg-canvas text-fg">
      <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-line p-3.5 space-y-1.5 bg-surface-2">
        <div className="px-2.5 py-2 text-xs font-semibold">Linyi Console</div>
        {(
          [
            { id: "overview", label: "指标概览", icon: LayoutDashboard },
            { id: "tasks", label: "代理看板", icon: ListTodo },
            { id: "settings", label: "工作区设置", icon: Settings },
            { id: "auth", label: "账号登录页", icon: Lock },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = nav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setNav(item.id)}
              className={cn(
                "w-full px-3 min-h-[36px] rounded-[10px] flex items-center gap-2 text-xs cursor-pointer transition-colors",
                active
                  ? "bg-surface border border-line font-medium text-fg"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <div className="lg:col-span-9 p-4 sm:p-5 space-y-4">
        {nav === "overview" && <BentoMetrics className="max-w-none" />}
        {nav === "tasks" && <AgentKanban className="max-w-none" />}
        {nav === "settings" && <SettingsPanel className="max-w-none" />}
        {nav === "auth" && (
          <div className="flex justify-center py-4">
            <AuthCard />
          </div>
        )}

        {!embedded && nav === "overview" && (
          <div className="pt-2">
            <AgentKanban className="max-w-none" />
          </div>
        )}
      </div>
    </div>
  );
}
