"use client";

import * as React from "react";
import { MailCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/registry/ui/button/component";
import { Checkbox } from "@/registry/ui/checkbox/component";
import { Field, FieldControl, FieldError, FieldLabel } from "@/registry/ui/field/component";

export type SubmitState = "idle" | "submitting" | "success" | "error";

export interface NewsletterSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 同意条款那一行的文字 */
  consentLabel?: React.ReactNode;
  /** 是否要求勾选同意，默认 true */
  requireConsent?: boolean;
  /**
   * 提交邮箱。返回的 Promise 失败时显示错误句。
   * 不传时按演示处理：600 毫秒后当作成功。接入时务必传入。
   */
  onSubscribe?: (email: string) => Promise<void>;
  /** 成功后显示的确认信息 */
  successMessage?: (email: string) => React.ReactNode;
  placeholder?: string;
  submitLabel?: string;
  /** 表单下方的小字 */
  note?: React.ReactNode;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const demoSubscribe = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<NewsletterSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

/**
 * 订阅分节：邮箱、同意勾选，提交有加载、成功、失败三态。
 * 校验在提交时做：先查邮箱格式，再查同意；一次只显示第一条错误，焦点移到出错的地方。
 */
export function NewsletterSection({
  eyebrow,
  title = "新组件和修复，每周一封。",
  description,
  headingAs,
  consentLabel = "我同意接收更新邮件",
  requireConsent = true,
  onSubscribe = demoSubscribe,
  successMessage = (email) => `确认邮件已发到 ${email}`,
  placeholder = "you@example.com",
  submitLabel = "订阅",
  note = "不发广告，也不转给别人。每封邮件底部都能退订。",
  className,
  ...props
}: NewsletterSectionProps) {
  const [email, setEmail] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [state, setState] = React.useState<SubmitState>("idle");
  const [error, setError] = React.useState<"email" | "consent" | null>(null);
  const [submitted, setSubmitted] = React.useState("");
  const emailRef = React.useRef<HTMLInputElement>(null);
  const consentRef = React.useRef<HTMLButtonElement>(null);
  const pending = React.useRef(false);
  const statusRef = React.useRef<HTMLDivElement>(null);
  const focusEmailNext = React.useRef(false);
  const emailErrorId = React.useId();
  const consentErrorId = React.useId();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError("email");
      emailRef.current?.focus();
      return;
    }
    if (requireConsent && !consent) {
      setError("consent");
      consentRef.current?.focus();
      return;
    }
    setError(null);
    pending.current = true;
    setState("submitting");
    try {
      await onSubscribe(value);
      setSubmitted(value);
      setState("success");
    } catch {
      setState("error");
    } finally {
      pending.current = false;
    }
  };

  const reset = () => {
    setEmail("");
    setConsent(false);
    focusEmailNext.current = true;
    setState("idle");
  };

  /** 成功后焦点移到确认信息；点「换个邮箱」回到表单后焦点回邮箱框 */
  React.useEffect(() => {
    if (state === "success") statusRef.current?.focus();
    if (state === "idle" && focusEmailNext.current) {
      focusEmailNext.current = false;
      emailRef.current?.focus();
    }
  }, [state]);

  return (
    <section data-slot="newsletter-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        <div className="mx-auto max-w-xl rounded-panel border border-line bg-surface p-5 @2xl:p-6">
          {state === "success" ? (
            <div ref={statusRef} role="status" tabIndex={-1} className="flex flex-col items-center py-2 text-center outline-none">
              <span aria-hidden="true" className="inline-flex size-10 items-center justify-center rounded-pill bg-success/10 text-success">
                <MailCheck className="size-5" />
              </span>
              <p className="mt-3 text-sm font-medium text-fg">{successMessage(submitted)}</p>
              <Button variant="ghost" size="sm" className="mt-3" onClick={reset}>
                换个邮箱
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="space-y-3">
              {state === "error" && (
                <p role="alert" className="rounded-control border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-danger">
                  没订阅上，稍后再试一次。
                </p>
              )}
              <div className="flex flex-col gap-2 @md:flex-row @md:items-start">
                <Field invalid={error === "email"} className="flex-1">
                  <FieldLabel className="sr-only">邮箱</FieldLabel>
                  <FieldControl
                    ref={emailRef}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={placeholder}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error === "email") setError(null);
                    }}
                    aria-describedby={error === "email" ? emailErrorId : undefined}
                  />
                  {error === "email" && (
                    <FieldError id={emailErrorId} match>
                      邮箱格式不对
                    </FieldError>
                  )}
                </Field>
                <Button type="submit" variant="dark" loading={state === "submitting"} className="@md:shrink-0">
                  {state === "submitting" ? "提交中" : submitLabel}
                </Button>
              </div>
              {requireConsent && (
                <div>
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-fg-secondary">
                    <Checkbox
                      ref={consentRef}
                      size="sm"
                      checked={consent}
                      invalid={error === "consent"}
                      aria-describedby={error === "consent" ? consentErrorId : undefined}
                      onCheckedChange={(checked) => {
                        setConsent(checked === true);
                        if (error === "consent") setError(null);
                      }}
                      className="mt-px"
                    />
                    <span>{consentLabel}</span>
                  </label>
                  {error === "consent" && (
                    <p id={consentErrorId} className="mt-1 pl-6 text-[11px] leading-snug text-danger">
                      请先勾选同意
                    </p>
                  )}
                </div>
              )}
              {note && <p className="text-[11px] leading-relaxed text-fg-muted">{note}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
