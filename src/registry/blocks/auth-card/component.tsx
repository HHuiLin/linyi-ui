"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface AuthCardProps {
  compact?: boolean;
  className?: string;
}

export function AuthCard({ compact = false, className }: AuthCardProps) {
  const uid = React.useId();
  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [status, setStatus] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 6) {
      setStatus("请输入有效邮箱及至少 6 位密码");
      return;
    }
    setStatus(mode === "login" ? "已提交登录请求" : "已创建账号并发送验证邮件");
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[230px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-semibold text-fg">账号登录</span>
          <span className="text-fg-muted">SSO</span>
        </div>
        <div className="h-5 rounded-[6px] border border-line bg-well" />
        <div className="h-5 rounded-pill bg-accent text-accent-fg text-[9px] flex items-center justify-center">
          继续
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-sm rounded-panel border border-line bg-surface p-5 sm:p-6 space-y-5", className)}>
      <div
        role="tablist"
        aria-label="认证模式"
        className="grid grid-cols-2 rounded-pill border border-line bg-well p-1"
      >
        {(
          [
            { id: "login", label: "登录" },
            { id: "register", label: "注册" },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(tab.id);
                setStatus(null);
              }}
              className={cn(
                "relative rounded-pill py-1.5 text-xs font-medium cursor-pointer transition-colors",
                active ? "text-fg" : "text-fg-secondary"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`auth-card-mode-${uid}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block space-y-1 text-xs">
          <span className="text-fg-secondary">工作邮箱</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full h-control-md rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none focus:border-accent"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="text-fg-secondary">密码</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少 6 位字符"
            className="w-full h-control-md rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none focus:border-accent"
          />
        </label>

        <button type="submit" className="lg-btn lg-accent btn-beam h-control-md w-full text-xs mt-1">
          <span>{mode === "login" ? "登录工作区" : "创建账号"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {status && (
        <div className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-[11px] flex items-center gap-1.5 text-fg-secondary">
          <Check className="h-3.5 w-3.5 text-accent flex-shrink-0" />
          <span>{status}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-line">
        <button
          type="button"
          onClick={() => setStatus("已触发 GitHub OAuth 登录")}
          className="ui-btn ui-btn-default h-9 text-xs"
        >
          <span>GitHub</span>
        </button>
        <button
          type="button"
          onClick={() => setStatus("已触发 Google OAuth 登录")}
          className="ui-btn ui-btn-default h-9 text-xs"
        >
          <span>Google</span>
        </button>
      </div>
    </div>
  );
}
