import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { getChangelog } from "@/data/changelog";
import { ChangelogClient } from "./changelog-client";

export const metadata: Metadata = {
  title: "更新记录",
  description: "Linyi UI 每次上线的新组件、改进和修复，按天排列。",
};

export default function ChangelogPage() {
  return (
    <>
      <main className="mx-auto max-w-[760px] px-4 pb-24 pt-16 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">更新记录</h1>
        <p className="mt-3 text-sm" style={{ color: "var(--fg-muted)" }}>
          每次上线的新组件、改进和修复。
        </p>
        <ChangelogClient days={getChangelog()} />
      </main>
      <SiteFooter />
    </>
  );
}
