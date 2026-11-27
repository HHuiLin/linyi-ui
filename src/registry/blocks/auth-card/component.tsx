"use client";

import * as React from "react";
import { Check, AlertCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tabs, TabsList, TabsTrigger } from "@/registry/ui/tabs/component";
import { Input } from "@/registry/ui/input/component";
import { Button } from "@/registry/ui/button/component";

export type AuthMode = "login" | "register";

export interface AuthProviderOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface AuthSubmitPayload {
  mode: AuthMode;
  email: string;
  password: string;
}

export interface AuthFeedback {
  tone: "success" | "error" | "info";
  message: string;
}

export interface AuthCardLabels {
  loginTab?: string;
  registerTab?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  passwordLabel?: string;
  passwordPlaceholder?: string;
  loginSubmit?: string;
  registerSubmit?: string;
}

export interface AuthCardProps {
  mode?: AuthMode;
  defaultMode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  defaultEmail?: string;
  onSubmit?: (payload: AuthSubmitPayload) => void | Promise<void>;
  providers?: AuthProviderOption[];
  onProviderClick?: (providerId: string) => void;
  loading?: boolean;
  error?: string | null;
  success?: string | null;
  feedback?: AuthFeedback | null;
  minPasswordLength?: number;
  labels?: AuthCardLabels;
  footerSlot?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

const DEFAULT_PROVIDERS: AuthProviderOption[] = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
];

export function AuthCard({
  mode: controlledMode,
  defaultMode = "login",
  onModeChange,
  defaultEmail = "",
  onSubmit,
  providers = DEFAULT_PROVIDERS,
  onProviderClick,
  loading = false,
  error,
  success,
  feedback,
  minPasswordLength = 6,
  labels,
  footerSlot,
  compact = false,
  className,
}: AuthCardProps) {
  const uid = React.useId();
  const [internalMode, setInternalMode] = React.useState<AuthMode>(defaultMode);
  const [email, setEmail] = React.useState(defaultEmail);
  const [password, setPassword] = React.useState("");
  const [internalLoading, setInternalLoading] = React.useState(false);
  const [internalFeedback, setInternalFeedback] = React.useState<AuthFeedback | null>(null);

  const mode = controlledMode ?? internalMode;
  const isSubmitting = loading || internalLoading;

  const activeFeedback: AuthFeedback | null = React.useMemo(() => {
    if (feedback) return feedback;
    if (error) return { tone: "error", message: error };
    if (success) return { tone: "success", message: success };
    return internalFeedback;
  }, [feedback, error, success, internalFeedback]);

  const resolvedLabels = {
    loginTab: labels?.loginTab ?? "登录",
    registerTab: labels?.registerTab ?? "注册",
    emailLabel: labels?.emailLabel ?? "工作邮箱",
    emailPlaceholder: labels?.emailPlaceholder ?? "name@company.com",
    passwordLabel: labels?.passwordLabel ?? "密码",
    passwordPlaceholder: labels?.passwordPlaceholder ?? `至少 ${minPasswordLength} 位字符`,
    loginSubmit: labels?.loginSubmit ?? "登录工作区",
    registerSubmit: labels?.registerSubmit ?? "创建账号",
  };

  const handleModeChange = (next: string | number | null) => {
    if (next !== "login" && next !== "register") return;
    if (controlledMode === undefined) setInternalMode(next);
    setInternalFeedback(null);
    onModeChange?.(next);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes("@") || password.length < minPasswordLength) {
      setInternalFeedback({
        tone: "error",
        message: `请输入有效邮箱及至少 ${minPasswordLength} 位密码`,
      });
      return;
    }

    if (onSubmit) {
      try {
        setInternalLoading(true);
        setInternalFeedback(null);
        await onSubmit({ mode, email: trimmedEmail, password });
      } catch (err) {
        const message = err instanceof Error ? err.message : "提交失败，请稍后重试";
        setInternalFeedback({ tone: "error", message });
      } finally {
        setInternalLoading(false);
      }
      return;
    }

    setInternalFeedback({
      tone: "success",
      message: mode === "login" ? "已提交登录请求" : "已创建账号并发送验证邮件",
    });
  };

  const handleProvider = (provider: AuthProviderOption) => {
    if (onProviderClick) {
      onProviderClick(provider.id);
      return;
    }
    setInternalFeedback({
      tone: "info",
      message: `已触发 ${provider.label} OAuth 登录`,
    });
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[230px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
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

  const emailId = `${uid}-email`;
  const passwordId = `${uid}-password`;
  const hasError = activeFeedback?.tone === "error";

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-panel border border-line bg-surface p-5 sm:p-6 space-y-5",
        className
      )}
    >
      <Tabs value={mode} onValueChange={handleModeChange}>
        <TabsList variant="pill" fullWidth aria-label="认证模式">
          <TabsTrigger value="login">{resolvedLabels.loginTab}</TabsTrigger>
          <TabsTrigger value="register">{resolvedLabels.registerTab}</TabsTrigger>
        </TabsList>
      </Tabs>

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="space-y-1 text-xs">
          <label htmlFor={emailId} className="block text-fg-secondary">
            {resolvedLabels.emailLabel}
          </label>
          <Input
            id={emailId}
            type="email"
            variant="well"
            size="md"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={resolvedLabels.emailPlaceholder}
            disabled={isSubmitting}
            invalid={hasError && !email.includes("@")}
          />
        </div>

        <div className="space-y-1 text-xs">
          <label htmlFor={passwordId} className="block text-fg-secondary">
            {resolvedLabels.passwordLabel}
          </label>
          <Input
            id={passwordId}
            type="password"
            variant="well"
            size="md"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={resolvedLabels.passwordPlaceholder}
            disabled={isSubmitting}
            invalid={hasError && password.length < minPasswordLength}
          />
        </div>

        <Button
          type="submit"
          variant="accent"
          radius="pill"
          loading={isSubmitting}
          className="lg-btn lg-accent btn-beam h-control-md w-full text-xs mt-1"
        >
          <span>{mode === "login" ? resolvedLabels.loginSubmit : resolvedLabels.registerSubmit}</span>
          {!isSubmitting && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
        </Button>
      </form>

      {activeFeedback && (
        <div
          role={activeFeedback.tone === "error" ? "alert" : "status"}
          aria-live={activeFeedback.tone === "error" ? "assertive" : "polite"}
          className={cn(
            "rounded-[10px] border px-3 py-2 text-[11px] flex items-center gap-1.5",
            activeFeedback.tone === "error"
              ? "border-danger-border bg-danger-soft text-danger"
              : activeFeedback.tone === "success"
              ? "border-success-border bg-success-soft text-success"
              : "border-line bg-surface-2 text-fg-secondary"
          )}
        >
          {activeFeedback.tone === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          )}
          <span>{activeFeedback.message}</span>
        </div>
      )}

      {providers.length > 0 && (
        <div
          className={cn(
            "grid gap-2 pt-3 border-t border-line",
            providers.length === 1 ? "grid-cols-1" : "grid-cols-2"
          )}
        >
          {providers.map((provider) => (
            <Button
              key={provider.id}
              type="button"
              variant="surface"
              size="md"
              disabled={isSubmitting}
              onClick={() => handleProvider(provider)}
              className="h-9 text-xs"
            >
              {provider.icon}
              <span>{provider.label}</span>
            </Button>
          ))}
        </div>
      )}

      {footerSlot && <div className="pt-1 text-xs text-fg-muted">{footerSlot}</div>}
    </div>
  );
}
