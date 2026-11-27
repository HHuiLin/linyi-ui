"use client";

import Link from "next/link";
import { CATALOG_ITEMS } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";

function GithubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 0 1 .64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 0 1 0-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 0 1 0 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0 0 12 1.27" />
    </svg>
  );
}

export function HeroGithubPill() {
  const reactCount = CATALOG_ITEMS.length;
  const templateCount = TEMPLATES.length;

  return (
    <div className="github-beam-wrap inline-flex shrink-0 rounded-full">
      <div className="github-beam-bloom" aria-hidden="true" />
      <div className="github-beam-inner relative z-10 inline-flex items-center rounded-full p-0.5 text-xs">
        <span className="inline-flex items-center">
          <a
            href="https://github.com/HHuiLin/linyi-ui"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Linyi UI React GitHub 仓库"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-150 hover:text-[var(--fg-primary)]"
            style={{ color: "var(--fg-secondary)" }}
          >
            <GithubIcon />
          </a>
          <Link
            href="/components/motion"
            className="-ml-1 inline-flex min-h-7 items-center gap-1 rounded-full py-1 pr-3 pl-1 transition-opacity hover:opacity-80"
          >
            <span className="font-mono-num font-medium" style={{ color: "var(--fg-primary)" }}>
              {reactCount}
            </span>
            <span style={{ color: "var(--fg-secondary)" }}>React</span>
          </Link>
        </span>

        <span
          className="mx-0.5 h-3.5 w-px shrink-0"
          style={{ background: "var(--line-strong)" }}
          aria-hidden="true"
        />

        <span className="inline-flex items-center">
          <a
            href="https://github.com/HHuiLin/linyi-ui"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Linyi UI 整站模板与 Registry"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-150 hover:text-[var(--fg-primary)]"
            style={{ color: "var(--fg-secondary)" }}
          >
            <GithubIcon />
          </a>
          <Link
            href="/templates"
            className="-ml-1 inline-flex min-h-7 items-center gap-1 rounded-full py-1 pr-3 pl-1 transition-opacity hover:opacity-80"
          >
            <span className="font-mono-num font-medium" style={{ color: "var(--fg-primary)" }}>
              {templateCount}
            </span>
            <span style={{ color: "var(--fg-secondary)" }}>整站模板</span>
          </Link>
        </span>
      </div>
    </div>
  );
}
