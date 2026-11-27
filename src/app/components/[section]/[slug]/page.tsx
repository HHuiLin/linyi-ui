"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Lock,
  SlidersHorizontal,
  Video,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  FileCode2,
} from "lucide-react";
import {
  SECTION_META,
  generateItemCode,
  generateItemPrompt,
  getCatalogItem,
  getCliCommand,
  getDefaultParams,
  getItemSpecs,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import { getRegistrySource } from "@/generated/registry-sources";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { ProBadge } from "@/components/ui/pro-badge";
import { LiquidSwitch } from "@/components/ui/liquid-switch";
import { CopyButton } from "@/components/ui/copy-button";
import { CodeViewer } from "@/components/ui/code-viewer";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { StudioOverlay } from "@/components/studio-overlay";
import { useApp } from "@/components/app-provider";

type DeliveryTab = "code" | "cli" | "prompt" | "specs";
type CodeView = "component" | "demo";
type StageViewport = "desktop" | "tablet" | "mobile";
type PM = "bun" | "npm" | "pnpm" | "yarn";

const DELIVERY_TABS = [
  { id: "code" as DeliveryTab, label: "源码" },
  { id: "cli" as DeliveryTab, label: "CLI" },
  { id: "prompt" as DeliveryTab, label: "Prompt" },
  { id: "specs" as DeliveryTab, label: "参数" },
] as const;

const CODE_VIEW_OPTIONS = [
  { id: "component" as CodeView, label: "组件源码" },
  { id: "demo" as CodeView, label: "使用示例" },
] as const;

const VIEWPORT_OPTIONS = [
  { id: "desktop" as StageViewport, label: "桌面", icon: <Monitor className="w-3.5 h-3.5" /> },
  { id: "tablet" as StageViewport, label: "平板", icon: <Tablet className="w-3.5 h-3.5" /> },
  { id: "mobile" as StageViewport, label: "手机", icon: <Smartphone className="w-3.5 h-3.5" /> },
] as const;

const VIEWPORT_META: Record<StageViewport, { maxWidth: string; badge?: string }> = {
  desktop: { maxWidth: "100%" },
  tablet: { maxWidth: "768px", badge: "768px" },
  mobile: { maxWidth: "375px", badge: "375px" },
};

const PM_OPTIONS = [
  { id: "bun" as PM, label: "bun" },
  { id: "npm" as PM, label: "npm" },
  { id: "pnpm" as PM, label: "pnpm" },
  { id: "yarn" as PM, label: "yarn" },
] as const;

export default function ComponentDetailPage() {
  const params = useParams<{ section: string; slug: string }>();
  const item = getCatalogItem(params.section, params.slug);
  const { theme, proUnlocked, proTier, unlockPro, cmdOpen } = useApp();

  const [values, setValues] = useState<Record<string, number | string | boolean>>(() =>
    item ? getDefaultParams(item) : {}
  );
  const [showGrid, setShowGrid] = useState(true);
  const [viewport, setViewport] = useState<StageViewport>("desktop");
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [studioOpen, setStudioOpen] = useState(false);

  const [tab, setTab] = useState<DeliveryTab>("code");
  const [codeView, setCodeView] = useState<CodeView>("component");
  const [pm, setPm] = useState<PM>("bun");
  const [licenseInput, setLicenseInput] = useState("");
  const [licenseError, setLicenseError] = useState<string | null>(null);

  useEffect(() => {
    if (item) {
      setValues(getDefaultParams(item));
      setViewport("desktop");
      setCodeView("component");
    }
  }, [item]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (cmdOpen) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        setStudioOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen]);

  const registrySource = item ? getRegistrySource(item.section, item.slug) : undefined;

  const generatedCode = useMemo(
    () => (item ? generateItemCode(item, values, codeView) : ""),
    [item, values, codeView]
  );
  const generatedPrompt = useMemo(
    () => (item ? generateItemPrompt(item, values) : ""),
    [item, values]
  );

  if (!item) {
    return (
      <div className="specimen-panel p-8 text-center space-y-4">
        <div className="text-sm font-medium">未找到该组件</div>
        <Link href="/components/ui" className="lg-btn lg-clear px-4 py-2 text-xs">
          <span>返回组件库</span>
        </Link>
      </div>
    );
  }

  const sectionMeta = SECTION_META[item.section as CatalogSection];
  const siblings = getItemsBySection(item.section);
  const curIdx = siblings.findIndex((s) => s.slug === item.slug);
  const prevItem = curIdx > 0 ? siblings[curIdx - 1] : null;
  const nextItem = curIdx >= 0 && curIdx < siblings.length - 1 ? siblings[curIdx + 1] : null;

  const hasParams = (item.params?.length ?? 0) > 0;
  const hasTierAccess =
    proUnlocked &&
    (proTier === "bundle" ||
      proTier === "team" ||
      (proTier === "oriental" && item.section === "oriental") ||
      (proTier === "ai" && item.section === "agents") ||
      (proTier === "ui" && (item.section === "motion" || item.section === "blocks")));
  const isCodeLocked = item.tier === "pro" && !hasTierAccess;
  const specs = getItemSpecs(item);
  const cliCmd = getCliCommand(item, pm);
  const activeViewport = VIEWPORT_META[viewport];

  const handleUnlock = () => {
    const res = unlockPro(licenseInput);
    if (!res.ok) setLicenseError(res.message);
    else {
      setLicenseError(null);
      setLicenseInput("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href={sectionMeta.href} className="lg-btn lg-clear px-3.5 min-h-[34px] text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{sectionMeta.label}</span>
          </Link>
          <span className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
            {item.code}
          </span>
          <h1 className="text-lg font-semibold tracking-tight">{item.name}</h1>
          {item.tier === "pro" ? (
            <ProBadge />
          ) : (
            <span
              className="font-mono-num text-[10px] px-1.5 py-[3px] rounded-[5px]"
              style={{ background: "var(--bg-well)", color: "var(--fg-secondary)" }}
            >
              Free
            </span>
          )}
          {registrySource && (
            <span
              className="font-mono-num text-[10px] px-1.5 py-[3px] rounded-[5px]"
              style={{
                background: "var(--status-success-soft)",
                color: "var(--status-success)",
                border: "1px solid var(--status-success-border)",
              }}
            >
              Registry
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <CopyButton
            text={generatedPrompt}
            label="复制 Prompt"
            toastMessage="已复制 Prompt"
            variant="clear"
          />
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="lg-btn lg-dark px-3.5 min-h-[34px] text-xs"
            title="快捷键 P"
          >
            <Video className="w-3.5 h-3.5" aria-hidden="true" />
            <span>演播态</span>
            <kbd className="font-mono-num text-[10px] opacity-65">P</kbd>
          </button>
        </div>
      </div>

      {/* Stage + Optional Inspector */}
      <section className="specimen-panel p-2.5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div
            className={`${
              hasParams && inspectorOpen ? "lg:col-span-8" : "lg:col-span-12"
            } inset-well min-h-[360px] flex flex-col justify-between transition-all ${
              showGrid ? "arch-grid" : ""
            }`}
            style={{
              backgroundColor: "var(--bg-canvas)",
              color: "var(--fg-primary)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 relative z-10">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGrid((g) => !g)}
                  className="lg-btn lg-clear px-3 min-h-[32px] text-[11px]"
                >
                  <span>{showGrid ? "网格开" : "网格关"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <SpringTabs
                  layoutId={`stage-viewport-${item.slug}`}
                  ariaLabel="舞台视口宽度"
                  variant="icon"
                  options={VIEWPORT_OPTIONS}
                  value={viewport}
                  onChange={setViewport}
                />

                {hasParams && (
                  <button
                    type="button"
                    aria-expanded={inspectorOpen}
                    onClick={() => setInspectorOpen((o) => !o)}
                    className="lg-btn lg-clear px-3 min-h-[32px] text-[11px]"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{inspectorOpen ? "收起参数" : "参数"}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center px-4 pb-6">
              <div
                style={{ maxWidth: activeViewport.maxWidth }}
                className={`w-full transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  viewport !== "desktop"
                    ? "rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg-canvas)]/80 shadow-[var(--elevation-panel)] overflow-hidden"
                    : ""
                }`}
              >
                {activeViewport.badge && (
                  <div className="px-3 py-1.5 border-b border-[var(--line-subtle)] flex items-center justify-between font-mono-num text-[10px] text-[var(--fg-muted)]">
                    <span>{viewport === "tablet" ? "平板视口" : "手机视口"}</span>
                    <span>{activeViewport.badge}</span>
                  </div>
                )}
                <div
                  className={`flex items-center justify-center w-full ${
                    viewport !== "desktop" ? "p-4 min-h-[220px]" : ""
                  }`}
                >
                  <CatalogPreview
                    section={item.section}
                    slug={item.slug}
                    values={values}
                    forcedTheme={theme}
                  />
                </div>
              </div>
            </div>
          </div>

          {hasParams && inspectorOpen && (
            <aside
              className="lg:col-span-4 rounded-[12px] p-4 flex flex-col justify-between gap-4"
              style={{
                background: "var(--bg-canvas)",
                border: "1px solid var(--line-subtle)",
              }}
            >
              <div className="space-y-4">
                <div
                  className="flex items-center justify-between pb-2.5"
                  style={{ borderBottom: "1px solid var(--line-subtle)" }}
                >
                  <span className="text-xs font-medium">参数调节</span>
                  <button
                    type="button"
                    onClick={() => setValues(getDefaultParams(item))}
                    className="lg-btn lg-clear px-3 min-h-[30px] text-[11px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>重置</span>
                  </button>
                </div>

                {item.params!.map((p) => {
                  const val = values[p.key];
                  const fieldId = `param-${item.slug}-${p.key}`;
                  if (p.type === "range") {
                    const num = Number(val ?? p.defaultValue);
                    return (
                      <div key={p.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={fieldId}>{p.label}</label>
                          <span className="font-mono-num" style={{ color: "var(--accent)" }}>
                            {num}
                            {p.unit ?? ""}
                          </span>
                        </div>
                        <input
                          id={fieldId}
                          type="range"
                          min={p.min}
                          max={p.max}
                          step={p.step}
                          value={num}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, [p.key]: parseFloat(e.target.value) }))
                          }
                          className="spec-slider w-full"
                        />
                      </div>
                    );
                  }

                  if (p.type === "select" && p.options) {
                    return (
                      <div key={p.key} className="space-y-1.5">
                        <div className="text-xs">{p.label}</div>
                        <SpringTabs
                          layoutId={fieldId}
                          ariaLabel={p.label}
                          size="sm"
                          fullWidth
                          options={p.options.map((opt) => ({ id: opt.value, label: opt.label }))}
                          value={String(val)}
                          onChange={(next) => setValues((prev) => ({ ...prev, [p.key]: next }))}
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={p.key} className="flex items-center justify-between min-h-[32px]">
                      <label htmlFor={fieldId} className="text-xs cursor-pointer">
                        {p.label}
                      </label>
                      <LiquidSwitch
                        id={fieldId}
                        checked={Boolean(val)}
                        onCheckedChange={(next) => setValues((prev) => ({ ...prev, [p.key]: next }))}
                        label={p.label}
                      />
                    </div>
                  );
                })}
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* 4-Tab Delivery Dock with SpringTabs */}
      <section className="specimen-panel p-3 space-y-3">
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-2.5"
          style={{ borderBottom: "1px solid var(--line-subtle)" }}
        >
          <SpringTabs
            layoutId={`delivery-tabs-${item.slug}`}
            ariaLabel="交付方式"
            size="sm"
            options={DELIVERY_TABS}
            value={tab}
            onChange={setTab}
          />

          {tab === "code" && !isCodeLocked && (
            <div className="flex items-center gap-2">
              {registrySource && (
                <SpringTabs
                  layoutId={`code-view-${item.slug}`}
                  ariaLabel="源码视图"
                  size="sm"
                  options={CODE_VIEW_OPTIONS}
                  value={codeView}
                  onChange={setCodeView}
                />
              )}
              <CopyButton text={generatedCode} label="复制" toastMessage="已复制源码" />
            </div>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${tab}-${codeView}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={EASE_OUT}
          >
            {tab === "code" && (
              <div className="relative rounded-[12px] overflow-hidden" style={{ background: "#141412", color: "#E6E4DC" }}>
                {registrySource && !isCodeLocked && (
                  <div
                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num"
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.025)",
                    }}
                  >
                    <span className="flex items-center gap-2 text-[#C8C5BC]">
                      <FileCode2 className="w-3.5 h-3.5 opacity-70" />
                      <span>
                        {codeView === "component"
                          ? registrySource.targetPath
                          : `examples/${item.slug}-demo.tsx`}
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {registrySource.dependencies.map((dep) => (
                        <span
                          key={dep}
                          className="px-2 py-0.5 rounded-[5px] text-[10px]"
                          style={{
                            background: "rgba(255,255,255,0.07)",
                            color: "#D8D5CC",
                          }}
                        >
                          {dep}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {isCodeLocked ? (
                  <div className="p-5">
                    <pre className="font-mono-num text-xs leading-relaxed opacity-55 select-none overflow-hidden max-h-[140px]">
                      {generatedCode.split("\n").slice(0, 2).join("\n")}
                      {"\n"}
                      <span className="blur-[4px] inline-block">
                        {generatedCode.split("\n").slice(2, 7).join("\n")}
                      </span>
                    </pre>

                    <div
                      className="mt-4 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.10)" }}
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <Lock className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                        <span>输入激活码解锁 Pro 源码（测试码：LINYI-PRO-2026）</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={licenseInput}
                          onChange={(e) => setLicenseInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                          placeholder="LINYI-PRO-2026"
                          className="text-xs font-mono-num px-3.5 min-h-[34px] rounded-full outline-none w-44"
                          style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.16)",
                            color: "#F3F1EC",
                          }}
                        />
                        <button type="button" onClick={handleUnlock} className="lg-btn lg-accent px-4 min-h-[34px] text-xs">
                          <span>解锁</span>
                        </button>
                      </div>
                    </div>
                    {licenseError && (
                      <div className="mt-2 text-[11px]" style={{ color: "#DA523B" }}>
                        {licenseError}
                      </div>
                    )}
                  </div>
                ) : (
                  <CodeViewer code={generatedCode} />
                )}
              </div>
            )}

            {tab === "cli" && (
              <div className="space-y-2.5">
                <SpringTabs
                  layoutId={`detail-cli-pm-${item.slug}`}
                  ariaLabel="包管理器"
                  size="sm"
                  options={PM_OPTIONS}
                  value={pm}
                  onChange={setPm}
                />
                <div className="inset-well p-3.5 flex items-center justify-between gap-3">
                  <code className="font-mono-num text-xs overflow-x-auto no-scrollbar">{cliCmd}</code>
                  <CopyButton text={cliCmd} label="复制" toastMessage="已复制 CLI 命令" />
                </div>
                <div className="inset-well p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-medium flex-shrink-0" style={{ color: "var(--fg-secondary)" }}>
                      首次安装样式包
                    </span>
                    <code className="font-mono-num text-[11px] truncate" style={{ color: "var(--fg-muted)" }}>
                      {pm === "bun"
                        ? "bunx --bun shadcn@latest add @linyi-ui/linyi-theme"
                        : pm === "pnpm"
                        ? "pnpm dlx shadcn@latest add @linyi-ui/linyi-theme"
                        : pm === "yarn"
                        ? "yarn dlx shadcn@latest add @linyi-ui/linyi-theme"
                        : "npx shadcn@latest add @linyi-ui/linyi-theme"}
                    </code>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a
                      href="/r/linyi-theme.json"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono-num text-[11px] hover:underline"
                      style={{ color: "var(--fg-secondary)" }}
                    >
                      <span>linyi-theme.json</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <CopyButton
                      text={
                        pm === "bun"
                          ? "bunx --bun shadcn@latest add @linyi-ui/linyi-theme"
                          : pm === "pnpm"
                          ? "pnpm dlx shadcn@latest add @linyi-ui/linyi-theme"
                          : pm === "yarn"
                          ? "yarn dlx shadcn@latest add @linyi-ui/linyi-theme"
                          : "npx shadcn@latest add @linyi-ui/linyi-theme"
                      }
                      label="复制"
                      toastMessage="已复制样式包安装命令"
                    />
                  </div>
                </div>
                {registrySource && (
                  <div className="inset-well p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                      Registry JSON：{registrySource.registryUrl}
                    </span>
                    <a
                      href={registrySource.registryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono-num text-[11px] hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      <span>查看原始 JSON</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {tab === "prompt" && (
              <div className="inset-well p-4 space-y-3">
                <pre className="whitespace-pre-wrap font-mono-num text-xs leading-relaxed">
                  {generatedPrompt}
                </pre>
                <div className="flex justify-end">
                  <CopyButton text={generatedPrompt} label="复制 Prompt" toastMessage="已复制 Prompt" />
                </div>
              </div>
            )}

            {tab === "specs" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {specs.map((s, idx) => (
                  <div
                    key={s.label}
                    className="rounded-[12px] p-4 space-y-2"
                    style={{ background: "var(--bg-canvas)", border: "1px solid var(--line-subtle)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{s.label}</span>
                      <span className="font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
                      {s.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between pt-2">
        {prevItem ? (
          <Link
            href={`/components/${prevItem.section}/${prevItem.slug}`}
            className="lg-btn lg-clear px-4 min-h-[38px] text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{prevItem.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {nextItem ? (
          <Link
            href={`/components/${nextItem.section}/${nextItem.slug}`}
            className="lg-btn lg-clear px-4 min-h-[38px] text-xs"
          >
            <span>{nextItem.name}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <span />
        )}
      </div>

      <StudioOverlay
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        section={item.section}
        slug={item.slug}
        title={item.name}
        values={values}
      />
    </div>
  );
}
