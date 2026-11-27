"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProBadge } from "./ui/pro-badge";

interface RulesState {
  noGradient: boolean;
  hairline: boolean;
  concentric: boolean;
  singleAccent: boolean;
}

const RULE_ITEMS: { key: keyof RulesState; label: string }[] = [
  { key: "noGradient", label: "移除渐变背景" },
  { key: "hairline", label: "1px 描边与内槽" },
  { key: "concentric", label: "同心圆角与液态按钮" },
  { key: "singleAccent", label: "单一强调色" },
];

export function StyleCompare() {
  const router = useRouter();
  const [rules, setRules] = useState<RulesState>({
    noGradient: false,
    hairline: false,
    concentric: false,
    singleAccent: false,
  });

  const toggle = (key: keyof RulesState) =>
    setRules((prev) => ({ ...prev, [key]: !prev[key] }));

  const setAll = (val: boolean) =>
    setRules({ noGradient: val, hairline: val, concentric: val, singleAccent: val });

  const { noGradient, hairline, concentric, singleAccent } = rules;

  return (
    <section aria-label="样式对比" className="specimen-panel p-3 sm:p-4">
      <span className="crosshair ch-tl" aria-hidden="true" />
      <span className="crosshair ch-tr" aria-hidden="true" />
      <span className="crosshair ch-bl" aria-hidden="true" />
      <span className="crosshair ch-br" aria-hidden="true" />

      <div className="flex items-center justify-between px-1 pb-3">
        <h2 className="text-xs font-semibold">样式对比</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setAll(false)} className="lg-btn lg-clear text-xs px-3.5 min-h-[32px]">
            <span>还原</span>
          </button>
          <button type="button" onClick={() => setAll(true)} className="lg-btn lg-accent text-xs px-3.5 min-h-[32px]">
            <span>全部应用</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <div className="lg:col-span-7 inset-well arch-grid p-6 flex items-center justify-center min-h-[280px]">
          <div
            className="w-full max-w-[320px] p-5 transition-all duration-300"
            style={{
              background: noGradient
                ? "var(--bg-surface)"
                : "linear-gradient(135deg, #4F46E5 0%, #9333EA 52%, #EC4899 100%)",
              color: noGradient ? "var(--fg-primary)" : "#FFFFFF",
              border: hairline ? "1px solid var(--line-strong)" : "2px solid rgba(168, 85, 247, 0.75)",
              boxShadow: hairline
                ? "none"
                : "0 22px 44px -8px rgba(147, 51, 234, 0.55), 0 0 24px rgba(59, 130, 246, 0.35)",
              borderRadius: concentric ? "20px" : "28px",
            }}
          >
            <div className="flex items-center justify-between mb-3">
              {singleAccent && noGradient ? (
                <ProBadge />
              ) : (
                <span
                  className="text-[11px] font-medium px-2.5 py-0.5 transition-all"
                  style={{
                    borderRadius: "9999px",
                    background: singleAccent
                      ? "rgba(255,255,255,0.18)"
                      : "linear-gradient(90deg, #06B6D4, #3B82F6)",
                    color: "#FFFFFF",
                    border: singleAccent ? "1px solid rgba(255,255,255,0.28)" : "none",
                  }}
                >
                  Pro
                </span>
              )}
              <span
                className="font-mono-num text-[11px]"
                style={{ color: noGradient ? "var(--fg-muted)" : "rgba(255,255,255,0.75)" }}
              >
                LIFETIME
              </span>
            </div>

            <div className="text-lg font-semibold mb-3">完整组件库</div>

            <div
              className="p-3 mb-4 flex items-baseline justify-between transition-all"
              style={{
                borderRadius: concentric ? "12px" : "4px",
                background: hairline
                  ? noGradient
                    ? "var(--bg-well)"
                    : "rgba(0,0,0,0.22)"
                  : noGradient
                  ? "rgba(99, 102, 241, 0.12)"
                  : "rgba(255,255,255,0.16)",
                border: hairline
                  ? noGradient
                    ? "1px solid var(--line-well)"
                    : "1px solid rgba(255,255,255,0.18)"
                  : "1px solid rgba(255,255,255,0.3)",
              }}
            >
              <span className="font-mono-num text-2xl font-semibold">¥699</span>
              <span
                className="font-mono-num text-[10px]"
                style={{ color: singleAccent ? (noGradient ? "var(--accent)" : "#FFFFFF") : "#67E8F9" }}
              >
                一次买断
              </span>
            </div>

            {concentric ? (
              <button
                type="button"
                onClick={() => router.push("/pricing")}
                className={`lg-btn ${singleAccent ? "lg-dark" : "lg-clear"} w-full py-2.5 text-xs`}
              >
                <span>立即获取</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/pricing")}
                className="w-full py-2.5 text-xs font-medium rounded-full cursor-pointer transition-all"
                style={{
                  background: singleAccent
                    ? noGradient
                      ? "#1F1C18"
                      : "#FFFFFF"
                    : "linear-gradient(90deg, #06B6D4 0%, #8B5CF6 50%, #F43F5E 100%)",
                  color: singleAccent ? (noGradient ? "#F5F2EA" : "#1F1C18") : "#FFFFFF",
                  boxShadow: singleAccent ? "none" : "0 8px 20px rgba(244, 63, 94, 0.35)",
                }}
              >
                立即获取
              </button>
            )}
          </div>
        </div>

        {/* Semantic single-button switch rows — zero nested interactive elements */}
        <div className="lg:col-span-5 flex flex-col justify-center gap-2">
          {RULE_ITEMS.map((item) => {
            const on = rules[item.key];
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => toggle(item.key)}
                className="w-full min-h-[48px] rounded-[12px] px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer transition-colors border border-[var(--line-subtle)] hover:border-[var(--line-strong)]"
                style={{
                  background: "var(--bg-canvas)",
                }}
              >
                <span className="text-xs font-medium">{item.label}</span>
                <span className="lg-switch pointer-events-none" data-on={String(on)} aria-hidden="true">
                  <span className="lg-switch-thumb" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
