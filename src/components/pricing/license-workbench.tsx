"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, CheckCircle2, ArrowUpRight, RotateCcw, Terminal } from "lucide-react";
import { useApp, type ProLicenseTier } from "@/components/app-provider";
import { CopyButton } from "@/components/ui/copy-button";
import { ProBadge } from "@/components/ui/pro-badge";

const TEST_CODES = [
  { code: "LINYI-PRO-2026", label: "全量合集" },
  { code: "LINYI-ORIENTAL-2026", label: "东方雅集" },
  { code: "LINYI-UI-2026", label: "UI 与区块" },
  { code: "LINYI-AI-2026", label: "AI 套件" },
  { code: "LINYI-TEAM-2026", label: "团队席位" },
] as const;

const TIER_NAMES: Record<ProLicenseTier, string> = {
  none: "",
  ui: "已激活 UI 与区块版",
  oriental: "已激活 东方雅集套件",
  ai: "已激活 AI 代理套件",
  bundle: "已激活 Pro 全量合集",
  team: "已激活 Team 团队授权",
};

export interface LicenseWorkbenchProps {
  highlightedNote?: string | null;
}

export function LicenseWorkbench({ highlightedNote }: LicenseWorkbenchProps) {
  const { proUnlocked, proTier, licenseKey, unlockPro, resetPro } = useApp();
  const [keyInput, setKeyInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = unlockPro(keyInput);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setKeyInput("");
  };

  const quickActivate = (code: string) => {
    setKeyInput(code);
    const res = unlockPro(code);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setKeyInput("");
  };

  const cliInstallSnippet = `LINYI_PRO_TOKEN=${licenseKey ?? "LINYI-PRO-2026"} npx shadcn@latest add @linyi-ui/liquid-glass-lens`;

  return (
    <section id="license-unlock" className="scroll-mt-24">
      <div className="specimen-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {proUnlocked ? (
                <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
              ) : (
                <KeyRound className="w-4 h-4 text-accent" aria-hidden="true" />
              )}
              <span className="text-sm font-semibold">
                {proUnlocked ? TIER_NAMES[proTier] : "激活码解锁"}
              </span>
              {proUnlocked && <ProBadge />}
            </div>

            {highlightedNote && !proUnlocked && (
              <div className="text-xs text-fg-secondary">{highlightedNote}</div>
            )}
          </div>

          {proUnlocked ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/components/motion/liquid-glass-lens"
                className="lg-btn lg-dark px-4 h-control-md text-xs"
              >
                <span>查看 Pro 源码</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={resetPro}
                className="lg-btn lg-clear px-3.5 h-control-md text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重置</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="LINYI-PRO-2026"
                aria-label="Pro 激活码"
                className="flex-1 md:w-56 text-xs font-mono-num px-3.5 h-control-md rounded-pill outline-none border border-line-strong bg-well text-fg focus:border-accent"
              />
              <button type="submit" className="lg-btn lg-accent px-5 h-control-md text-xs flex-shrink-0">
                <span>解锁</span>
              </button>
            </form>
          )}
        </div>

        {proUnlocked ? (
          <div className="inset-well p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-fg-muted flex-shrink-0" aria-hidden="true" />
              <code className="font-mono-num text-xs truncate text-fg">{cliInstallSnippet}</code>
            </div>
            <CopyButton text={cliInstallSnippet} label="复制" toastMessage="已复制 CLI 命令" />
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-fg-muted">测试码：</span>
              {TEST_CODES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => quickActivate(item.code)}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-2 px-3 py-1 text-[11px] hover:border-line-strong cursor-pointer transition-colors"
                >
                  <span className="font-mono-num font-medium text-fg">{item.code}</span>
                  <span className="text-fg-muted">{item.label}</span>
                </button>
              ))}
            </div>

            {feedback && (
              <span
                className="text-xs"
                style={{ color: feedback.ok ? "var(--status-success)" : "var(--accent)" }}
              >
                {feedback.text}
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
