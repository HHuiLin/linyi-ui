"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Copy, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";
import { DeviceMockup } from "@/registry/motion/device-mockup/component";

export interface TerminalStep {
  id: string;
  /** 可复制的命令 */
  command: string;
  /** 命令上方的注释，显示为 # 开头的灰字 */
  comment?: string;
  /** 执行后的输出行 */
  output?: string[];
}

export interface TerminalTab {
  id: string;
  /** 标签文字，如“安装”“配置”“运行” */
  label: string;
  /** 终端顶栏标题，默认取 label */
  title?: string;
  steps: TerminalStep[];
}

export interface HeroTerminalAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface HeroInteractiveTerminalProps
  extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children" | "onCopy"> {
  badge?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** 描述下方的要点列表 */
  highlights?: string[];
  primaryAction?: HeroTerminalAction;
  secondaryAction?: HeroTerminalAction;
  /** 标题标签层级，默认 h1 */
  headingAs?: "h1" | "h2" | "h3";
  tabs: TerminalTab[];
  /** 受控：当前标签 */
  activeTab?: string;
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  /** 切换标签后逐条显示命令，默认开启；减弱动效时直接全部显示 */
  autoPlay?: boolean;
  /** 每条命令的间隔（毫秒），默认 900 */
  stepInterval?: number;
  /** 复制命令后回调，复制失败时 ok 为 false */
  onCopy?: (detail: { tabId: string; step: TerminalStep; ok: boolean }) => void;
}

async function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 受限环境下改用下面的兼容写法
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function ActionButton({ action, primary }: { action: HeroTerminalAction; primary?: boolean }) {
  const className = cn(
    "h-10 px-5 text-sm sm:h-control-md",
    primary ? "lg-btn lg-accent btn-beam" : "ui-btn ui-btn-default"
  );
  const content = (
    <>
      <span>{action.label}</span>
      {primary && <ArrowRight className="size-3.5" aria-hidden="true" />}
    </>
  );
  return action.href ? (
    <a href={action.href} onClick={action.onClick} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

/**
 * 命令行交互首屏：左侧定位与双按钮，右侧多标签终端。
 * 切换标签后命令按间隔逐条点亮并显示输出，点击任一命令跳到该步并停止自动播放，每条命令可单独复制。
 */
export function HeroInteractiveTerminal({
  badge,
  title,
  description,
  highlights = [],
  primaryAction,
  secondaryAction,
  headingAs: Heading = "h1",
  tabs,
  activeTab,
  defaultTab,
  onTabChange,
  autoPlay = true,
  stepInterval = 900,
  onCopy,
  className,
  ...props
}: HeroInteractiveTerminalProps) {
  const uid = React.useId();
  const reduceMotion = useReducedMotion();
  const [innerTab, setInnerTab] = React.useState(defaultTab ?? tabs[0]?.id ?? "");
  const tab = tabs.find((t) => t.id === (activeTab ?? innerTab)) ?? tabs[0];
  const total = tab?.steps.length ?? 0;

  const [playToken, setPlayToken] = React.useState(0);
  const playKey = `${tab?.id ?? ""}:${playToken}`;
  const [stepState, setStepState] = React.useState({ key: "", count: 0, manual: false });
  const animate = autoPlay && !reduceMotion;
  const ownState = stepState.key === playKey;
  const revealed = ownState ? stepState.count : animate ? Math.min(1, total) : total;
  const current = revealed - 1;
  const manual = ownState && stepState.manual;

  // 逐条点亮：只在标签或重播时启动，点击某一步后停止
  React.useEffect(() => {
    if (!animate || manual || total <= 1) return;
    let n = 1;
    const timer = setInterval(() => {
      n += 1;
      setStepState({ key: playKey, count: n, manual: false });
      if (n >= total) clearInterval(timer);
    }, stepInterval);
    return () => clearInterval(timer);
  }, [animate, manual, playKey, total, stepInterval]);

  const [copied, setCopied] = React.useState<{ id: string; ok: boolean } | null>(null);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const selectTab = (id: string, focus = false) => {
    if (activeTab === undefined) setInnerTab(id);
    onTabChange?.(id);
    if (focus) tabRefs.current[id]?.focus();
  };

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    selectTab(tabs[next].id, true);
  };

  const copy = async (step: TerminalStep) => {
    if (!tab) return;
    const ok = await writeClipboard(step.command);
    setCopied({ id: step.id, ok });
    onCopy?.({ tabId: tab.id, step, ok });
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(null), 1600);
  };

  const copiedStep = copied ? tab?.steps.find((s) => s.id === copied.id) : undefined;

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 @4xl:grid-cols-[1fr_1.15fr] @4xl:gap-12 @4xl:py-20">
        <div className="min-w-0">
          {badge && (
            <div className="mb-5 inline-flex items-center gap-2 font-mono-num text-[11px] text-fg-secondary">
              <span aria-hidden="true" className="size-1.5 rounded-pill bg-accent" />
              {badge}
            </div>
          )}
          <Heading className="text-balance text-3xl font-semibold leading-tight tracking-tight text-fg @2xl:text-[2.5rem]">
            {title}
          </Heading>
          {description && (
            <p className="mt-4 max-w-lg text-pretty text-sm leading-relaxed text-fg-secondary @2xl:text-base">{description}</p>
          )}
          {highlights.length > 0 && (
            <ul className="mt-5 space-y-2">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-fg-secondary">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          {(primaryAction || secondaryAction) && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {primaryAction && <ActionButton action={primaryAction} primary />}
              {secondaryAction && <ActionButton action={secondaryAction} />}
            </div>
          )}
        </div>

        <DeviceMockup variant="terminal" title={tab?.title ?? tab?.label} label="交互终端" className="min-w-0">
          <div role="tablist" aria-label="终端步骤" className="mb-3 flex flex-wrap gap-1">
            {tabs.map((t, i) => {
              const selected = t.id === tab?.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[t.id] = el;
                  }}
                  id={`${uid}-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(t.id)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-pill px-3 text-[11px] outline-none transition-[background-color,color,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                    selected
                      ? "bg-[color-mix(in_oklab,currentColor_14%,transparent)] opacity-100"
                      : "opacity-60 hover:opacity-90"
                  )}
                >
                  <span className="font-mono-num opacity-60">{String(i + 1).padStart(2, "0")}</span>
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={tab ? `${uid}-tab-${tab.id}` : undefined}
            className="min-h-[248px]"
          >
            <ol className="space-y-1">
              {tab?.steps.map((step, i) => {
                const state = i < current ? "done" : i === current ? "current" : "pending";
                const isCopied = copied?.id === step.id && copied.ok;
                return (
                  <li
                    key={step.id}
                    aria-current={state === "current" ? "step" : undefined}
                    className={cn(
                      "rounded-[8px] transition-[background-color,opacity] duration-200",
                      state === "current" && "bg-[color-mix(in_oklab,currentColor_9%,transparent)]",
                      state === "pending" && "opacity-40"
                    )}
                  >
                    <div className="flex items-start gap-1 py-1 pl-2 pr-1">
                      <button
                        type="button"
                        onClick={() => setStepState({ key: playKey, count: i + 1, manual: true })}
                        className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5 rounded-[6px] py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {step.comment && <span className="opacity-50"># {step.comment}</span>}
                        <span className="flex min-w-0 gap-2">
                          <span aria-hidden="true" className={cn("select-none", state === "pending" ? "opacity-60" : "text-accent")}>
                            {state === "done" ? "✓" : "$"}
                          </span>
                          <code className="min-w-0 break-all">{step.command}</code>
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`复制命令：${step.command}`}
                        onClick={() => copy(step)}
                        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] opacity-60 outline-none transition-[opacity,background-color] duration-150 hover:bg-[color-mix(in_oklab,currentColor_12%,transparent)] hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {isCopied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                      </button>
                    </div>
                    {i <= current && step.output && step.output.length > 0 && (
                      <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={EASE_OUT}
                        className="space-y-0.5 pb-1.5 pl-7 pr-2 text-[11px] opacity-65"
                      >
                        {step.output.map((line, j) => (
                          <div key={j} className="break-all">
                            {line}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[color-mix(in_oklab,currentColor_14%,transparent)] pt-2.5 text-[11px]">
            <span className="font-mono-num opacity-60">
              {Math.max(0, revealed)} / {total}
            </span>
            <button
              type="button"
              onClick={() => setPlayToken((t) => t + 1)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill px-2.5 opacity-70 outline-none transition-[opacity,background-color] duration-150 hover:bg-[color-mix(in_oklab,currentColor_12%,transparent)] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              重新播放
            </button>
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? (copied.ok ? `已复制：${copiedStep?.command ?? ""}` : "复制失败，请手动选中命令") : ""}
          </span>
        </DeviceMockup>
      </div>
    </section>
  );
}
