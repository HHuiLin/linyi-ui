"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import Link from "next/link";
import { motion } from "motion/react";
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
  generateItemPrompt,
  generateParameterizedExample,
  getCatalogItem,
  PRO_REGISTRY_COMPONENTS_JSON,
  PRO_REGISTRY_HINT,
  getCliCommand,
  getDefaultParams,
  getItemSpecs,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import type { DetailSource } from "@/components/previews/detail-source";
import { ResolvedDemoContext } from "@/components/previews/bind-demo";
import { highlightCodeHtml } from "@/lib/highlight-code";
import { HighlightedCode } from "@/components/ui/code-viewer";
import type { ComponentApi } from "@/registry/api-types";
import { ApiReference } from "@/components/api-reference";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { FrameSizer } from "@/components/blocks/frame-sizer";
import { ProBadge } from "@/components/ui/pro-badge";
import { LiquidSwitch } from "@/components/ui/liquid-switch";
import { CopyButton } from "@/components/ui/copy-button";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview, preloadSectionPreviews } from "@/components/previews/preload-preview";
import { StudioOverlay } from "@/components/studio-overlay";
import { useApp } from "@/components/app-provider";

type DeliveryTab = "code" | "api" | "cli" | "prompt" | "specs";
type CodeView = "component" | "demo" | "params";
type StageViewport = "desktop" | "tablet" | "mobile";
type PM = "bun" | "npm" | "pnpm" | "yarn";
type CliMode = "url" | "namespace";

const CLI_MODE_OPTIONS = [
  { id: "url" as CliMode, label: "免配置直链" },
  { id: "namespace" as CliMode, label: "@linyi-ui 命名空间" },
] as const;

const DELIVERY_TABS = [
  { id: "code" as DeliveryTab, label: "源码" },
  { id: "api" as DeliveryTab, label: "接口" },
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

const PM_OPTIONS = [
  { id: "bun" as PM, label: "bun" },
  { id: "npm" as PM, label: "npm" },
  { id: "pnpm" as PM, label: "pnpm" },
  { id: "yarn" as PM, label: "yarn" },
] as const;

export function ComponentDetailClient({
  section,
  slug,
  demo,
  detailSource: providedSource,
  api: providedApi,
}: {
  section: string;
  slug: string;
  demo: ComponentType<Record<string, unknown>> | null;
  detailSource?: DetailSource;
  api?: ComponentApi;
}) {
  const item = getCatalogItem(section, slug);
  const [loadedSource, setLoadedSource] = useState<DetailSource | undefined>();
  const [loadedApi, setLoadedApi] = useState<ComponentApi | undefined>();
  const detailSource = providedSource ?? loadedSource;
  const api = providedApi ?? loadedApi;
  const { theme, proUnlocked, proTier, unlockPro, cmdOpen } = useApp();

  const [values, setValues] = useState<Record<string, number | string | boolean>>(() =>
    item ? getDefaultParams(item) : {}
  );
  const [viewport, setViewport] = useState<StageViewport>("desktop");
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [studioOpen, setStudioOpen] = useState(false);

  const [tab, setTab] = useState<DeliveryTab>("code");
  const [codeView, setCodeView] = useState<CodeView>("component");
  const [pm, setPm] = useState<PM>("bun");
  const [cliMode, setCliMode] = useState<CliMode>("url");
  const [licenseInput, setLicenseInput] = useState("");
  const [licenseError, setLicenseError] = useState<string | null>(null);
  const [demoSource, setDemoSource] = useState<{ text: string; html: string } | null>(null);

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

  useEffect(() => {
    if (codeView !== "demo") return;
    let cancel = false;
    setDemoSource(null);
    fetch(`/sources/${section}/${slug}/demo.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { text?: string; html?: string } | null) => {
        if (cancel || !data?.html) return;
        setDemoSource({ text: data.text ?? "", html: data.html });
      })
      .catch(() => {
        if (!cancel) setDemoSource(null);
      });
    return () => {
      cancel = true;
    };
  }, [codeView, section, slug]);

  useEffect(() => {
    if (providedSource || !item) return;
    let cancel = false;
    const name = item.registryName ?? item.slug;
    fetch(`/r/${name}.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { files?: { target?: string; content?: string }[]; dependencies?: unknown[] } | null) => {
        if (cancel || !data) return;
        const files = Array.isArray(data.files) ? data.files : [];
        const file =
          files.find(
            (entry) =>
              typeof entry?.target === "string" &&
              entry.target.includes("components/linyi") &&
              typeof entry.content === "string"
          ) ?? files.find((entry) => typeof entry?.content === "string");
        const text = typeof file?.content === "string" ? file.content : "";
        if (!text) return;
        setLoadedSource({
          targetPath: typeof file?.target === "string" ? file.target : "",
          registryUrl: `/r/${name}.json`,
          dependencies: Array.isArray(data.dependencies)
            ? data.dependencies.filter((dep): dep is string => typeof dep === "string")
            : [],
          previewSnippet: "",
          componentText: text,
          componentHtml: highlightCodeHtml(text),
        });
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [providedSource, item]);

  useEffect(() => {
    if (providedApi || !item) return;
    let cancel = false;
    import("@/generated/registry-api")
      .then((mod) => {
        if (!cancel) setLoadedApi(mod.getRegistryApi(section, slug));
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [providedApi, item, section, slug]);

  const generatedCode = useMemo(() => {
    if (!item) return "";
    if (codeView === "params") return generateParameterizedExample(item, values, api);
    if (codeView === "demo") return demoSource?.text ?? "";
    return detailSource?.componentText ?? "";
  }, [item, values, codeView, detailSource, demoSource, api]);
  const generatedPrompt = useMemo(
    () => (item ? generateItemPrompt(item, values) : ""),
    [item, values]
  );

  if (!item) {
    return (
      <div className="specimen-panel p-8 text-center space-y-4">
        <div className="text-sm font-medium">未找到该组件</div>
        <Link href="/components/ui" className="ui-btn ui-btn-default px-4 py-2 text-xs">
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
    (proTier === "bundle" || proTier === "team" || (proTier === "blocks" && item.section === "blocks"));
  const isPro = item.tier === "pro";
  const isCodeLocked = isPro && !hasTierAccess;
  const codeViewOptions = [
    ...CODE_VIEW_OPTIONS,
    ...(hasParams && !isPro ? [{ id: "params" as CodeView, label: "当前参数" }] : []),
  ];
  const specs = getItemSpecs(item);
  const cliCmd = getCliCommand(item, pm, cliMode);
  const themeTarget = cliMode === "url" ? "https://linyiui.cn/r/linyi-theme.json" : "@linyi-ui/linyi-theme";
  const themeCliCmd =
    pm === "bun"
      ? `bunx --bun shadcn@latest add ${themeTarget}`
      : pm === "pnpm"
      ? `pnpm dlx shadcn@latest add ${themeTarget}`
      : pm === "yarn"
      ? `yarn dlx shadcn@latest add ${themeTarget}`
      : `npx shadcn@latest add ${themeTarget}`;
  const frameNominal =
    viewport === "desktop" ? null : viewport === "tablet" ? 768 : item.section === "blocks" ? 390 : 375;

  const handleUnlock = async () => {
    const res = await unlockPro(licenseInput);
    if (!res.ok) setLicenseError(res.message);
    else {
      setLicenseError(null);
      setLicenseInput("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href={sectionMeta.href}
            onMouseEnter={() => preloadSectionPreviews(item.section)}
            onFocus={() => preloadSectionPreviews(item.section)}
            className="ui-btn ui-btn-default px-3.5 min-h-[34px] text-xs"
          >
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
              免费
            </span>
          )}
          {detailSource && (
            <span
              className="font-mono-num text-[10px] px-1.5 py-[3px] rounded-[5px]"
              style={{
                background: "var(--status-success-soft)",
                color: "var(--status-success)",
                border: "1px solid var(--status-success-border)",
              }}
            >
              可安装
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
            className="ui-btn ui-btn-solid px-3.5 min-h-[34px] text-xs"
            title="快捷键 P"
          >
            <Video className="w-3.5 h-3.5" aria-hidden="true" />
            <span>演播态</span>
            <kbd className="font-mono-num text-[10px] opacity-65">P</kbd>
          </button>
        </div>
      </div>

      <section className="specimen-panel p-2.5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div
            className={`${
              hasParams && inspectorOpen ? "lg:col-span-8" : "lg:col-span-12"
            } inset-well flex flex-col justify-between transition ${
              item.section === "blocks" ? "min-h-[520px]" : "min-h-[360px]"
            }`}
            style={{ color: "var(--fg-primary)" }}
          >
            <div className={`flex flex-wrap items-center justify-end gap-2 relative z-10 ${item.section === "blocks" ? "p-2" : "p-3"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <SpringTabs
                  layoutId={`stage-viewport-${item.slug}`}
                  ariaLabel="舞台视口宽度"
                  variant="icon"
                  options={VIEWPORT_OPTIONS}
                  value={viewport}
                  onChange={setViewport}
                />
                {item.section === "blocks" ? (
                  <a
                    href={`/preview/blocks/${item.slug}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="ui-btn ui-btn-default px-3 min-h-control-sm text-[11px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>全屏预览</span>
                  </a>
                ) : null}

                {hasParams && (
                  <button
                    type="button"
                    aria-expanded={inspectorOpen}
                    onClick={() => setInspectorOpen((o) => !o)}
                    className="ui-btn ui-btn-default px-3 min-h-control-sm text-[11px]"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{inspectorOpen ? "收起参数" : "参数"}</span>
                  </button>
                )}
              </div>
            </div>

            <div
              className={`flex-1 flex w-full items-center justify-center ${
                item.section === "blocks" ? "px-0 pb-2" : "px-4 pb-6"
              }`}
            >
              <FrameSizer
                viewport={viewport}
                nominal={frameNominal}
                className={
                  viewport !== "desktop"
                    ? "rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg-canvas)]/80 shadow-[var(--elevation-panel)] overflow-hidden"
                    : undefined
                }
              >
                {frameNominal != null && (
                  <div className="px-3 py-1.5 border-b border-[var(--line-subtle)] flex items-center justify-between font-mono-num text-[10px] text-[var(--fg-muted)]">
                    <span>{viewport === "tablet" ? "平板视口" : "手机视口"}</span>
                    <span>{frameNominal}px</span>
                  </div>
                )}
                <div
                  className={`flex w-full items-center justify-center ${
                    viewport !== "desktop" ? "min-h-[220px] p-3" : item.section === "blocks" ? "min-h-[280px]" : ""
                  }`}
                >
                  <ResolvedDemoContext.Provider value={demo}>
                    <CatalogPreview
                      section={item.section}
                      slug={item.slug}
                      values={values}
                      forcedTheme={theme}
                      onValuesChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
                    />
                  </ResolvedDemoContext.Provider>
                </div>
              </FrameSizer>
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
                    className="ui-btn ui-btn-default px-3 min-h-[30px] text-[11px]"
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
                    <div key={p.key} className="flex items-center justify-between min-h-control-sm">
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

          {tab === "code" && !isPro && (
            <div className="flex items-center gap-2">
              {detailSource && (
                <SpringTabs
                  layoutId={`code-view-${item.slug}`}
                  ariaLabel="源码视图"
                  size="sm"
                  options={codeViewOptions}
                  value={codeView}
                  onChange={setCodeView}
                />
              )}
              <CopyButton text={generatedCode} label="复制" toastMessage="已复制源码" />
            </div>
          )}
        </div>

        <motion.div
          key={`${tab}-${codeView}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={EASE_OUT}
        >
          {tab === "code" && (
            <div
              className="relative rounded-[12px] overflow-hidden"
              style={{
                background: "var(--code-surface-bg, #141412)",
                color: "var(--code-surface-fg, #E6E4DC)",
              }}
            >
              {detailSource && !isCodeLocked && (
                <div
                  className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num"
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.025)",
                  }}
                >
                  <span
                    className="flex items-center gap-2 opacity-80"
                    style={{ color: "var(--code-surface-fg, #E6E4DC)" }}
                  >
                    <FileCode2 className="w-3.5 h-3.5 opacity-70" />
                    <span>
                      {codeView === "component"
                        ? detailSource.targetPath
                        : codeView === "params"
                          ? `examples/${item.slug}-current.tsx`
                          : `examples/${item.slug}-demo.tsx`}
                    </span>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {detailSource.dependencies.map((dep) => (
                      <span
                        key={dep}
                        className="px-2 py-0.5 rounded-[5px] text-[10px]"
                        style={{
                          background: "rgba(255,255,255,0.07)",
                          color: "var(--code-surface-fg, #E6E4DC)",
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
                  <p className="text-xs mb-3" style={{ color: "var(--code-surface-fg, #E6E4DC)" }}>
                    下面是导出签名，不含实现。
                  </p>
                  <pre className="font-mono-num text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    {detailSource?.previewSnippet || "签名随私有源一并提供。"}
                  </pre>

                  <div
                    className="mt-4 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.10)" }}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <Lock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--accent)" }} />
                      <span>
                        完整实现需要授权。
                        <Link href="/pricing" className="underline underline-offset-2 ml-1 hover:opacity-80">
                          查看授权方案
                        </Link>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={licenseInput}
                        onChange={(e) => setLicenseInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                        placeholder="输入激活码"
                        aria-label="Pro 激活码"
                        className="text-base sm:text-xs font-mono-num px-3.5 min-h-[34px] rounded-full outline-none w-44"
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          border: "1px solid rgba(255,255,255,0.16)",
                          color: "var(--code-surface-fg, #E6E4DC)",
                        }}
                      />
                      <button type="button" onClick={handleUnlock} className="lg-btn lg-accent btn-beam px-4 min-h-[34px] text-xs">
                        <span>激活</span>
                      </button>
                    </div>
                  </div>
                  {licenseError && (
                    <div className="mt-2 text-[11px]" style={{ color: "var(--accent)" }}>
                      {licenseError}
                    </div>
                  )}
                </div>
              ) : isPro ? (
                <div className="p-5">
                  <p className="text-xs mb-3" style={{ color: "var(--code-surface-fg, #E6E4DC)" }}>
                    已核验授权。这一页只保留签名，完整实现从私有源安装。
                  </p>
                  <pre className="font-mono-num text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
                    {detailSource?.previewSnippet || "签名随私有源一并提供。"}
                  </pre>
                </div>
              ) : (
                <HighlightedCode
                  html={
                    codeView === "demo"
                      ? (demoSource?.html ?? "")
                      : codeView === "params"
                        ? highlightCodeHtml(generatedCode)
                        : (detailSource?.componentHtml ?? "")
                  }
                />
              )}
            </div>
          )}

          {tab === "api" &&
            (api ? (
              <ApiReference api={api} />
            ) : (
              <div className="inset-well p-4 text-xs text-fg-secondary">暂无自动生成的属性契约。</div>
            ))}

          {tab === "cli" && isPro && (
            <div className="space-y-2.5">
              <p className="text-xs text-fg-secondary">{PRO_REGISTRY_HINT}</p>
              <div className="inset-well p-3.5 space-y-3">
                <pre className="font-mono-num text-xs leading-relaxed whitespace-pre-wrap">{PRO_REGISTRY_COMPONENTS_JSON}</pre>
                <div className="flex justify-end">
                  <CopyButton
                    text={PRO_REGISTRY_COMPONENTS_JSON}
                    label="复制配置"
                    toastMessage="已复制私有源配置"
                  />
                </div>
              </div>
              <p className="text-xs text-fg-secondary">
                安装时读取环境变量 <code className="font-mono-num text-fg">LINYI_PRO_TOKEN</code>
                。公开地址不提供这份源码。
              </p>
              {isCodeLocked && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={(e) => setLicenseInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void handleUnlock()}
                    placeholder="输入激活码"
                    aria-label="Pro 激活码"
                    className="text-base sm:text-xs font-mono-num px-3.5 min-h-[34px] rounded-full outline-none w-full sm:w-56 border border-line bg-surface"
                  />
                  <button type="button" onClick={() => void handleUnlock()} className="ui-btn ui-btn-accent px-4 min-h-[34px] text-xs">
                    <span>核验</span>
                  </button>
                </div>
              )}
              {licenseError && <div className="text-[11px] text-accent">{licenseError}</div>}
            </div>
          )}

          {tab === "cli" && !isPro && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SpringTabs
                  layoutId={`detail-cli-pm-${item.slug}`}
                  ariaLabel="包管理器"
                  size="sm"
                  options={PM_OPTIONS}
                  value={pm}
                  onChange={setPm}
                />
                <SpringTabs
                  layoutId={`detail-cli-mode-${item.slug}`}
                  ariaLabel="安装方式"
                  size="sm"
                  options={CLI_MODE_OPTIONS}
                  value={cliMode}
                  onChange={setCliMode}
                />
              </div>
              <div className="inset-well p-3.5 flex items-center justify-between gap-3">
                <code className="font-mono-num text-xs overflow-x-auto no-scrollbar">{cliCmd}</code>
                <CopyButton text={cliCmd} label="复制" toastMessage="已复制 CLI 命令" />
              </div>
              {cliMode === "namespace" && (
                <div className="inset-well p-3 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                  <span>
                    使用 <code className="font-mono-num text-fg">@linyi-ui</code> 前需在项目{" "}
                    <code className="font-mono-num text-fg">components.json</code> 中添加{" "}
                    <code className="font-mono-num text-fg">{`"@linyi-ui": "https://linyiui.cn/r/{name}.json"`}</code>
                  </span>
                  <CopyButton
                    text={`{\n  "registries": {\n    "@linyi-ui": "https://linyiui.cn/r/{name}.json"\n  }\n}`}
                    label="复制配置"
                    toastMessage="已复制 components.json 配置"
                  />
                </div>
              )}
              <div className="inset-well p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-medium flex-shrink-0" style={{ color: "var(--fg-secondary)" }}>
                    首次安装样式包
                  </span>
                  <code className="font-mono-num text-[11px] truncate" style={{ color: "var(--fg-muted)" }}>
                    {themeCliCmd}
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
                    text={themeCliCmd}
                    label="复制"
                    toastMessage="已复制样式包安装命令"
                  />
                </div>
              </div>
              {detailSource && (
                <div className="inset-well p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                    Registry JSON：{detailSource.registryUrl}
                  </span>
                  <a
                    href={detailSource.registryUrl}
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
      </section>

      <div className="flex items-center justify-between pt-2">
        {prevItem ? (
          <Link
            href={`/components/${prevItem.section}/${prevItem.slug}`}
            onMouseEnter={() => preloadPreview(prevItem.section, prevItem.slug)}
            onFocus={() => preloadPreview(prevItem.section, prevItem.slug)}
            className="ui-btn ui-btn-default px-4 min-h-[38px] text-xs"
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
            onMouseEnter={() => preloadPreview(nextItem.section, nextItem.slug)}
            onFocus={() => preloadPreview(nextItem.section, nextItem.slug)}
            className="ui-btn ui-btn-default px-4 min-h-[38px] text-xs"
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
