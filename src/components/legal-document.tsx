import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";

const GITHUB_ISSUES = "https://github.com/HHuiLin/linyi-ui/issues";

export function LegalDocument({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <main className="mx-auto max-w-[680px] px-4 pb-24 pt-16 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
          最近更新 {updated}
        </p>
        <div className="mt-10 space-y-8 text-sm leading-7" style={{ color: "var(--fg-secondary)" }}>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-medium" style={{ color: "var(--fg-primary)" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function GithubIssueLink({ children }: { children: ReactNode }) {
  return (
    <a
      href={GITHUB_ISSUES}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4 transition-colors hover:text-[var(--fg-primary)]"
    >
      {children}
    </a>
  );
}
