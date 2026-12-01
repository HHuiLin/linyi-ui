"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, CheckCircle2, RotateCcw, Terminal } from "lucide-react";
import { STATIC_LICENSE_MESSAGE, useApp, type ProLicenseTier } from "@/components/app-provider";
import { PRO_REGISTRY_COMPONENTS_JSON } from "@/data/catalog";
import { CopyButton } from "@/components/ui/copy-button";
import { ProBadge } from "@/components/ui/pro-badge";

const TIER_NAMES: Record<ProLicenseTier, string> = {
  none: "",
  blocks: "已核验 Pro 区块与整页",
  bundle: "已核验 Pro 全量含模板",
  team: "已核验团队授权",
};

export interface LicenseWorkbenchProps {
  highlightedNote?: string | null;
}

export function LicenseWorkbench({ highlightedNote }: LicenseWorkbenchProps) {
  const { proUnlocked, proTier, unlockPro, resetPro } = useApp();
  const [keyInput, setKeyInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await unlockPro(keyInput);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setKeyInput("");
  };

  const verifyConfigured = Boolean(process.env.NEXT_PUBLIC_LICENSE_VERIFY_URL);

  return (
    <section id="license-unlock" className="scroll-mt-24">
      <div className="specimen-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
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

            <div className="text-xs text-fg-secondary">
              {highlightedNote && !proUnlocked
                ? highlightedNote
                : verifyConfigured
                  ? "输入已获取的激活码，向授权服务核验档位。"
                  : STATIC_LICENSE_MESSAGE}
            </div>
          </div>

          {proUnlocked ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/components/blocks/data-table"
                className="ui-btn ui-btn-solid px-4 h-control-md text-xs"
              >
                <span>查看 Pro 区块</span>
              </Link>
              <button
                type="button"
                onClick={resetPro}
                className="ui-btn ui-btn-default px-3.5 h-control-md text-xs"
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
                placeholder="输入授权激活码"
                aria-label="Pro 激活码"
                className="flex-1 md:w-56 text-base sm:text-xs font-mono-num px-3.5 h-control-md rounded-pill outline-none border border-line-strong bg-well text-fg focus:border-accent"
              />
              <button type="submit" className="ui-btn ui-btn-accent px-5 h-control-md text-xs flex-shrink-0">
                <span>激活</span>
              </button>
            </form>
          )}
        </div>

        {proUnlocked ? (
          <div className="inset-well p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Terminal className="w-3.5 h-3.5 text-fg-muted flex-shrink-0" aria-hidden="true" />
              <code className="font-mono-num text-xs whitespace-pre-wrap text-fg">{PRO_REGISTRY_COMPONENTS_JSON}</code>
            </div>
            <CopyButton text={PRO_REGISTRY_COMPONENTS_JSON} label="复制" toastMessage="已复制私有源配置" />
          </div>
        ) : (
          feedback && (
            <div className="pt-3 border-t border-line">
              <span
                className="text-xs"
                style={{ color: feedback.ok ? "var(--status-success)" : "var(--accent)" }}
              >
                {feedback.text}
              </span>
            </div>
          )
        )}
      </div>
    </section>
  );
}
