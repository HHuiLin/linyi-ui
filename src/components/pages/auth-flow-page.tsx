"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button/component";
import { Input } from "@/registry/ui/input/component";
import { PasswordInput, type PasswordStrength } from "@/registry/ui/password-input/component";
import { OtpInput } from "@/registry/blocks/otp-input/component";
import { SpringTabs } from "@/components/ui/spring-tabs";

type AuthMode = "login" | "register" | "otp" | "reset";

const MODES: { id: AuthMode; label: string }[] = [
  { id: "login", label: "登录" },
  { id: "register", label: "注册" },
  { id: "otp", label: "验证码" },
  { id: "reset", label: "重置密码" },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthFlowPage() {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [strength, setStrength] = React.useState<PasswordStrength["level"]>(0);
  const [confirm, setConfirm] = React.useState("");
  const [code, setCode] = React.useState("");
  const [resetStep, setResetStep] = React.useState<"email" | "password">("email");
  const [status, setStatus] = React.useState<{ tone: "error" | "success"; message: string } | null>(null);

  const choose = (next: AuthMode) => {
    setMode(next);
    setPassword("");
    setConfirm("");
    setStrength(0);
    setCode("");
    setResetStep("email");
    setStatus(null);
  };

  const emailError = email.length > 0 && !EMAIL.test(email);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (mode !== "otp" && !EMAIL.test(email)) {
      setStatus({ tone: "error", message: "请输入有效的邮箱地址" });
      return;
    }
    if (mode === "login") {
      if (password.length < 8) {
        setStatus({ tone: "error", message: "密码至少 8 个字符" });
        return;
      }
      setStatus({ tone: "success", message: "已登录青简" });
      return;
    }
    if (mode === "register") {
      if (!name.trim()) {
        setStatus({ tone: "error", message: "请填写姓名" });
        return;
      }
      if (strength < 3) {
        setStatus({ tone: "error", message: "密码还不符合要求" });
        return;
      }
      setMode("otp");
      setStatus({ tone: "success", message: "验证码已发到邮箱" });
      return;
    }
    if (mode === "otp") {
      if (code.length < 6) {
        setStatus({ tone: "error", message: "请输入 6 位验证码" });
        return;
      }
      if (code === "000000") {
        setStatus({ tone: "error", message: "验证码不正确" });
        return;
      }
      setStatus({ tone: "success", message: "验证通过" });
      return;
    }
    if (resetStep === "email") {
      setResetStep("password");
      setStatus({ tone: "success", message: "重置邮件已发送" });
      return;
    }
    if (strength < 3) {
      setStatus({ tone: "error", message: "密码还不符合要求" });
      return;
    }
    if (password !== confirm) {
      setStatus({ tone: "error", message: "两次输入的密码不一致" });
      return;
    }
    setStatus({ tone: "success", message: "密码已更新" });
  };

  const submitLabel =
    mode === "login"
      ? "登录"
      : mode === "register"
        ? "创建账号"
        : mode === "otp"
          ? "验证"
          : resetStep === "email"
            ? "发送重置邮件"
            : "更新密码";

  const showPassword = mode === "login" || mode === "register" || (mode === "reset" && resetStep === "password");
  const showStrength = mode !== "login";

  return (
    <div className="@container min-w-0 bg-canvas text-fg">
      <div className="grid min-h-[100dvh] min-w-0 @[768px]:grid-cols-2">
      <aside className="flex min-w-0 items-end border-b border-line px-6 py-8 @[768px]:items-center @[768px]:border-b-0 @[768px]:border-r @[768px]:px-10">
        <div className="max-w-sm">
          <p className="font-serif text-3xl tracking-tight">青简</p>
          <p className="mt-3 text-sm leading-relaxed text-fg-secondary">发布、权限和审计放在一处。</p>
        </div>
      </aside>

      <div className="min-w-0 px-4 py-8 @[768px]:px-8">
        <form onSubmit={submit} className="mx-auto grid w-full max-w-sm gap-5">
          <SpringTabs layoutId="auth-flow-mode" ariaLabel="认证方式" options={MODES} value={mode} onChange={choose} fullWidth />

          {mode === "register" ? (
            <label className="grid gap-1.5 text-xs text-fg-secondary">
              姓名
              <Input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
            </label>
          ) : null}

          {mode !== "otp" ? (
            <label className="grid gap-1.5 text-xs text-fg-secondary">
              邮箱
              <Input
                type="email"
                value={email}
                invalid={emailError}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </label>
          ) : (
            <div className="grid gap-2">
              <p className="text-xs text-fg-secondary">{email ? `验证码发到 ${email}` : "输入 6 位验证码"}</p>
              <OtpInput value={code} onChange={setCode} length={6} />
              <button
                type="button"
                className="ui-btn ui-btn-ghost h-8 w-fit px-2 text-xs"
                onClick={() => setStatus({ tone: "success", message: "验证码已重新发送" })}
              >
                重新发送
              </button>
            </div>
          )}

          {showPassword ? (
            <label className="grid gap-1.5 text-xs text-fg-secondary">
              密码
              <PasswordInput
                value={password}
                onValueChange={(value, next) => {
                  setPassword(value);
                  setStrength(next.level);
                }}
                showStrength={showStrength}
                showChecklist={showStrength}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </label>
          ) : null}

          {mode === "reset" && resetStep === "password" ? (
            <label className="grid gap-1.5 text-xs text-fg-secondary">
              再次输入密码
              <PasswordInput
                value={confirm}
                onValueChange={(value) => setConfirm(value)}
                showStrength={false}
                showChecklist={false}
                autoComplete="new-password"
              />
            </label>
          ) : null}

          <Button type="submit" variant="dark" className="w-full">
            {submitLabel}
          </Button>

          <p
            role="status"
            className={status ? `text-xs ${status.tone === "error" ? "text-danger" : "text-success"}` : "sr-only"}
          >
            {status?.message ?? ""}
          </p>
        </form>
      </div>
      </div>
    </div>
  );
}
