"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FooterLink {
  label: string;
  href: string;
  /** 外部链接在新窗口打开 */
  external?: boolean;
  /** 链接后的小标记，如 “新” */
  badge?: string;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: FooterLink[];
}

export interface FooterSocial {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export interface FooterBrand {
  name: string;
  /** 品牌图标节点 */
  logo?: React.ReactNode;
  description?: React.ReactNode;
  /** 传入时品牌名渲染为链接 */
  href?: string;
}

export type FooterSystemState = "operational" | "degraded" | "outage";
export type SubscribeStatus = "idle" | "submitting" | "success" | "error";

export interface FooterNewsletter {
  title: string;
  description?: string;
  /** 输入框的读屏名称，默认 “邮箱地址” */
  inputLabel?: string;
  placeholder?: string;
  submitLabel?: string;
  submittingLabel?: string;
  successMessage?: string;
  /** 邮箱格式不对时的提示 */
  invalidMessage?: string;
  /** onSubscribe 抛错且没有错误信息时的提示 */
  failureMessage?: string;
}

export interface SiteFooterMatrixProps extends React.ComponentPropsWithRef<"footer"> {
  brand: FooterBrand;
  /** 链接分栏，建议 4 列 */
  columns: FooterColumn[];
  /** 订阅表单，传 false 时隐藏 */
  newsletter?: FooterNewsletter | false;
  /** 提交订阅；返回 Promise 时自动管理提交态，抛错时显示错误 */
  onSubscribe?: (email: string) => void | Promise<void>;
  /** 受控：订阅状态 */
  subscribeStatus?: SubscribeStatus;
  /** 受控：错误提示，配合 subscribeStatus="error" */
  subscribeError?: string;
  /** 受控：邮箱输入值 */
  email?: string;
  defaultEmail?: string;
  onEmailChange?: (email: string) => void;
  /** 服务状态指示 */
  status?: { state: FooterSystemState; label: string; href?: string };
  /** 底部合规链接 */
  legal?: FooterLink[];
  copyright?: React.ReactNode;
  socials?: FooterSocial[];
  /** 链接点击回调，可用于路由接管或埋点 */
  onLinkClick?: (link: FooterLink, event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** 链接导航的读屏名称，默认 “页脚导航” */
  navLabel?: string;
}

const DEFAULT_NEWSLETTER: Required<FooterNewsletter> = {
  title: "订阅更新",
  description: "",
  inputLabel: "邮箱地址",
  placeholder: "name@example.com",
  submitLabel: "订阅",
  submittingLabel: "提交中",
  successMessage: "已订阅，确认邮件已发送",
  invalidMessage: "请输入有效的邮箱地址",
  failureMessage: "订阅没有成功，请稍后再试",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATE_TONE: Record<FooterSystemState, string> = {
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-danger",
};

function FooterAnchor({
  link,
  onLinkClick,
  className,
}: {
  link: FooterLink;
  onLinkClick?: SiteFooterMatrixProps["onLinkClick"];
  className?: string;
}) {
  return (
    <a
      href={link.href}
      target={link.external ? "_blank" : undefined}
      rel={link.external ? "noopener noreferrer" : undefined}
      onClick={(e) => onLinkClick?.(link, e)}
      className={cn(
        "inline-flex min-h-6 items-center gap-1.5 rounded-[4px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
        className
      )}
    >
      {link.label}
      {link.badge && (
        <span className="rounded-badge bg-accent-soft px-1.5 py-px text-[10px] font-medium text-accent">{link.badge}</span>
      )}
      {link.external && <span className="sr-only">（新窗口打开）</span>}
    </a>
  );
}

/**
 * 多列页脚区块：品牌区、链接分栏、邮件订阅受控表单、服务状态点与合规链接。
 * 订阅表单内置格式校验、提交态与错误提示，也可整体受控；底部留出安全区。
 */
export function SiteFooterMatrix({
  brand,
  columns,
  newsletter = DEFAULT_NEWSLETTER,
  onSubscribe,
  subscribeStatus,
  subscribeError,
  email: emailProp,
  defaultEmail = "",
  onEmailChange,
  status,
  legal = [],
  copyright,
  socials = [],
  onLinkClick,
  navLabel = "页脚导航",
  className,
  ...props
}: SiteFooterMatrixProps) {
  const uid = React.useId();
  const copy = newsletter ? { ...DEFAULT_NEWSLETTER, ...newsletter } : null;
  const [innerEmail, setInnerEmail] = React.useState(defaultEmail);
  const email = emailProp ?? innerEmail;
  const [inner, setInner] = React.useState<{ status: SubscribeStatus; error?: string }>({ status: "idle" });
  const currentStatus = subscribeStatus ?? inner.status;
  const errorText = subscribeStatus === "error" ? subscribeError ?? copy?.failureMessage : inner.error;

  const changeEmail = (value: string) => {
    if (emailProp === undefined) setInnerEmail(value);
    onEmailChange?.(value);
    if (inner.status === "error" || inner.status === "success") setInner({ status: "idle" });
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!copy || currentStatus === "submitting") return;
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setInner({ status: "error", error: copy.invalidMessage });
      return;
    }
    setInner({ status: "submitting" });
    try {
      await onSubscribe?.(value);
      setInner({ status: "success" });
    } catch (err) {
      setInner({ status: "error", error: err instanceof Error && err.message ? err.message : copy.failureMessage });
    }
  };

  const messageId = `${uid}-message`;
  const invalid = currentStatus === "error";

  return (
    <footer
      className={cn("@container w-full border-t border-line bg-surface text-fg", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-[max(1rem,env(safe-area-inset-left))] pb-[max(2rem,env(safe-area-inset-bottom))] pt-12 @3xl:pt-16">
        <div className="grid gap-10 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-16">
          <div className="max-w-sm space-y-4">
            {brand.href ? (
              <a
                href={brand.href}
                className="inline-flex items-center gap-2.5 rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {brand.logo && <span aria-hidden="true" className="inline-flex [&_svg]:size-6">{brand.logo}</span>}
                <span className="text-base font-semibold tracking-tight">{brand.name}</span>
              </a>
            ) : (
              <div className="inline-flex items-center gap-2.5">
                {brand.logo && <span aria-hidden="true" className="inline-flex [&_svg]:size-6">{brand.logo}</span>}
                <span className="text-base font-semibold tracking-tight">{brand.name}</span>
              </div>
            )}
            {brand.description && <p className="text-sm leading-relaxed text-fg-secondary">{brand.description}</p>}
            {status && (
              <StatusPill status={status} onLinkClick={onLinkClick} />
            )}
          </div>

          {copy && (
            <form noValidate onSubmit={submit} className="space-y-3" aria-describedby={copy.description ? `${uid}-desc` : undefined}>
              <h2 className="text-sm font-semibold">{copy.title}</h2>
              {copy.description && (
                <p id={`${uid}-desc`} className="text-sm leading-relaxed text-fg-secondary">
                  {copy.description}
                </p>
              )}
              <div className="flex flex-col gap-2 @md:flex-row">
                <label htmlFor={`${uid}-email`} className="sr-only">
                  {copy.inputLabel}
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  placeholder={copy.placeholder}
                  disabled={currentStatus === "submitting"}
                  aria-invalid={invalid || undefined}
                  aria-describedby={messageId}
                  onChange={(e) => changeEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault();
                  }}
                  className={cn(
                    "h-10 min-w-0 flex-1 rounded-control border bg-well px-3.5 text-base text-fg outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-fg-muted focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent-soft disabled:opacity-60 @md:text-sm",
                    invalid ? "border-danger" : "border-line"
                  )}
                />
                <button
                  type="submit"
                  disabled={currentStatus === "submitting"}
                  aria-busy={currentStatus === "submitting" || undefined}
                  className="lg-btn lg-accent h-10 shrink-0 px-5 text-sm"
                >
                  {currentStatus === "submitting" ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                      {copy.submittingLabel}
                    </>
                  ) : currentStatus === "success" ? (
                    <>
                      <Check className="size-3.5" aria-hidden="true" />
                      {copy.submitLabel}
                    </>
                  ) : (
                    copy.submitLabel
                  )}
                </button>
              </div>
              <p
                id={messageId}
                aria-live="polite"
                className={cn("min-h-5 text-xs", invalid ? "text-danger" : "text-fg-secondary")}
              >
                {invalid ? errorText : currentStatus === "success" ? copy.successMessage : ""}
              </p>
            </form>
          )}
        </div>

        {columns.length > 0 && (
          <nav aria-label={navLabel} className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10 @2xl:grid-cols-4">
            {columns.map((col) => (
              <div key={col.id} className="min-w-0">
                <h2 className="mb-3 text-xs font-medium text-fg-muted">{col.title}</h2>
                <ul className="space-y-2 text-sm text-fg-secondary">
                  {col.links.map((link) => (
                    <li key={`${link.label}-${link.href}`}>
                      <FooterAnchor link={link} onLinkClick={onLinkClick} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-fg-muted @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {copyright && <span>{copyright}</span>}
            {legal.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {legal.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <FooterAnchor link={link} onLinkClick={onLinkClick} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {socials.length > 0 && (
            <ul className="flex items-center gap-1">
              {socials.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex size-9 items-center justify-center rounded-pill text-fg-secondary outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg [&_svg]:size-4"
                  >
                    <span aria-hidden="true" className="inline-flex">
                      {s.icon}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}

function StatusPill({
  status,
  onLinkClick,
}: {
  status: NonNullable<SiteFooterMatrixProps["status"]>;
  onLinkClick?: SiteFooterMatrixProps["onLinkClick"];
}) {
  const content = (
    <>
      <span aria-hidden="true" className="relative inline-flex size-2">
        <span className={cn("absolute inset-0 rounded-pill opacity-30 scale-[2]", STATE_TONE[status.state])} />
        <span className={cn("relative size-2 rounded-pill", STATE_TONE[status.state])} />
      </span>
      {status.label}
    </>
  );
  const cls =
    "inline-flex h-8 items-center gap-2.5 rounded-pill border border-line bg-well px-3 text-xs text-fg-secondary";
  if (status.href) {
    const link: FooterLink = { label: status.label, href: status.href };
    return (
      <a
        href={status.href}
        onClick={(e) => onLinkClick?.(link, e)}
        className={cn(cls, "outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg")}
      >
        {content}
      </a>
    );
  }
  return <p className={cls}>{content}</p>;
}
