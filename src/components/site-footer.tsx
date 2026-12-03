"use client";

import Link from "next/link";
import { CHART_COLLECTION, SECTION_META, SOUND_COLLECTION } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { FooterKeycaps } from "./home/footer-keycaps";

const GITHUB_REPO = "https://github.com/HHuiLin/linyi-ui";
const GITHUB_PROFILE = "https://github.com/HHuiLin";
const TELEGRAM_CHANNEL = "https://t.me/lintingyi";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 0 1 .64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 0 1 0-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 0 1 0 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0 0 12 1.27" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M21.426 3.635a1.5 1.5 0 0 0-1.563-.217L2.64 10.678a1.45 1.45 0 0 0 .06 2.696l4.46 1.547 1.685 5.294a1 1 0 0 0 1.662.39l2.487-2.487 4.492 3.314a1.5 1.5 0 0 0 2.357-.882l2.144-15.49a1.5 1.5 0 0 0-.561-1.425ZM9.74 14.37l-.78 2.98-.92-2.89 8.79-6.08-7.09 5.99Z" />
    </svg>
  );
}

function FooterLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const className =
    "inline-flex min-h-7 items-center text-sm transition-colors hover:text-[var(--fg-primary)]";

  const isFile = /\.(md|txt|json)$/.test(href);

  if (external || isFile) {
    return (
      <li>
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={className}
        >
          {children}
        </a>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        onMouseEnter={() => preloadRoutePreviews(href)}
        onFocus={() => preloadRoutePreviews(href)}
        className={className}
      >
        {children}
      </Link>
    </li>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <nav aria-label={title}>
      <p
        className="text-xs font-medium tracking-[0.08em]"
        style={{ color: "var(--fg-muted)" }}
      >
        {title}
      </p>
      <ul className="mt-4 flex flex-col" style={{ color: "var(--fg-secondary)" }}>
        {children}
      </ul>
    </nav>
  );
}

export function SiteFooter({
  maxWidthClass = "max-w-[1160px]",
  showKeycaps = false,
}: {
  maxWidthClass?: string;
  showKeycaps?: boolean;
}) {
  return (
    <footer style={{ borderTop: "1px solid var(--line-subtle)" }}>
      <div
        className={`${maxWidthClass} mx-auto px-4 sm:px-6 pt-14 pb-[max(2.5rem,env(safe-area-inset-bottom))]`}
      >
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 pb-8 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,minmax(0,1fr))]">
          <div className="col-span-2 max-w-xs md:col-span-4 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span
                className="grid size-7 place-items-center rounded-[9px]"
                style={{ background: "var(--bg-inverse)", color: "var(--fg-inverse)" }}
              >
                <svg width="17" height="17" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path
                    d="M12.75 13.5H21.25V40C21.25 43 23.75 44.5 26.25 42.5L36.25 32L26.75 13.5H36.25L43.75 29L27.75 49C22.25 54.5 12.75 51 12.75 42.5V13.5Z"
                    fill="currentColor"
                  />
                  <path
                    d="M46.25 13.5H55.25L44.75 35V51.5H36.25V33.5L46.25 13.5Z"
                    style={{ fill: "var(--accent)" }}
                  />
                </svg>
              </span>
              <span className="text-lg font-medium tracking-[-0.01em]">Linyi UI</span>
            </Link>

            <p className="mt-3 text-sm" style={{ color: "var(--fg-secondary)" }}>
              作者{" "}
              <a
                href={GITHUB_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 transition-colors hover:underline"
                style={{ color: "var(--fg-primary)" }}
              >
                阿霖
              </a>
            </p>

            <ul className="-ml-2 mt-3 flex items-center gap-1">
              <li>
                <a
                  href={GITHUB_REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="grid size-9 place-items-center rounded-full transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--fg-primary)]"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <GithubIcon />
                </a>
              </li>
              <li>
                <a
                  href={TELEGRAM_CHANNEL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram 频道"
                  className="grid size-9 place-items-center rounded-full transition-colors hover:bg-[var(--bg-surface-2)] hover:text-[var(--fg-primary)]"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <TelegramIcon />
                </a>
              </li>
            </ul>
          </div>

          <FooterColumn title="组件库">
            <FooterLink href="/components">组件</FooterLink>
            <FooterLink href="/components/ui">{SECTION_META.ui.label}</FooterLink>
            <FooterLink href="/components/motion">{SECTION_META.motion.label}</FooterLink>
            <FooterLink href="/components/oriental">{SECTION_META.oriental.label}</FooterLink>
            <FooterLink href="/components/agents">{SECTION_META.agents.label}</FooterLink>
            <FooterLink href="/blocks">区块与整页</FooterLink>
            <FooterLink href={CHART_COLLECTION.href}>{CHART_COLLECTION.label}</FooterLink>
            <FooterLink href={SOUND_COLLECTION.href}>{SOUND_COLLECTION.label}</FooterLink>
            <FooterLink href="/changelog">更新记录</FooterLink>
          </FooterColumn>

          <FooterColumn title="模板">
            {TEMPLATES.map((tpl) => (
              <FooterLink key={tpl.slug} href={`/templates/${tpl.slug}`}>
                {tpl.name}
              </FooterLink>
            ))}
            <FooterLink href="/templates">全部模板</FooterLink>
          </FooterColumn>

          <FooterColumn title="给代理">
            <FooterLink href="/AGENTS.md">代理说明</FooterLink>
            <FooterLink href={GITHUB_REPO + "/tree/main/packages/mcp"} external>
              MCP 服务
            </FooterLink>
            <FooterLink href="/llms.txt">llms.txt</FooterLink>
            <FooterLink href="/llms-full.txt">llms-full.txt</FooterLink>
          </FooterColumn>

          <FooterColumn title="本站">
            <FooterLink href="/pro">Linyi Pro</FooterLink>
            <FooterLink href="/pricing">定价</FooterLink>
            <FooterLink href={GITHUB_REPO} external>
              GitHub
            </FooterLink>
            <FooterLink href={TELEGRAM_CHANNEL} external>
              Telegram 频道
            </FooterLink>
          </FooterColumn>

          <div
            className="col-span-full flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-6 text-sm"
            style={{ borderColor: "var(--line-subtle)", color: "var(--fg-muted)" }}
          >
            <p>© 2026 Linyi UI</p>
            <Link
              href="/privacy"
              className="inline-flex min-h-7 items-center transition-colors hover:text-[var(--fg-primary)]"
            >
              隐私政策
            </Link>
            <Link
              href="/refunds"
              className="inline-flex min-h-7 items-center transition-colors hover:text-[var(--fg-primary)]"
            >
              退款
            </Link>
            <p>MIT</p>
          </div>
        </div>

        {showKeycaps && <FooterKeycaps />}
      </div>
    </footer>
  );
}
