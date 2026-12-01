"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
  /** 可跳过的步骤显示“跳过”按钮，跳过时不做校验 */
  optional?: boolean;
  content: React.ReactNode;
  /** 进入下一步前的校验；返回错误文字时阻塞，返回 Promise 时显示校验中 */
  validate?: () => string | null | undefined | Promise<string | null | undefined>;
}

export interface OnboardingWizardProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  steps: WizardStep[];
  /** 受控：当前步骤编号 */
  step?: string;
  defaultStep?: string;
  onStepChange?: (id: string) => void;
  /** 跳过可选步骤 */
  onSkip?: (id: string) => void;
  /** 最后一步校验通过后调用；返回 Promise 时按钮显示提交中 */
  onComplete?: () => void | Promise<void>;
  /** 受控：是否已完成；完成后右侧显示 doneContent */
  completed?: boolean;
  doneContent?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<typeof DEFAULT_LABELS>;
  headingLevel?: 2 | 3;
}

const DEFAULT_LABELS = {
  steps: "设置步骤",
  back: "上一步",
  next: "下一步",
  skip: "跳过",
  finish: "完成设置",
  validating: "校验中",
  submitting: "提交中",
  optional: "可选",
  done: "设置完成",
};

/**
 * 多步引导向导：左侧步骤清单，右侧受控表单逐步切换。
 * 每一步可挂校验，返回错误文字时阻塞前进；可选步骤可跳过；最后一步触发完成回调。
 */
export function OnboardingWizard({
  steps,
  step: stepProp,
  defaultStep,
  onStepChange,
  onSkip,
  onComplete,
  completed: completedProp,
  doneContent,
  title,
  description,
  labels: labelsProp,
  headingLevel = 2,
  className,
  ...props
}: OnboardingWizardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const H = `h${headingLevel}` as "h2" | "h3";
  const SubH = `h${headingLevel + 1}` as "h3" | "h4";
  const reduce = useReducedMotion();

  const [innerStep, setInnerStep] = React.useState(defaultStep ?? steps[0]?.id);
  const currentId = stepProp ?? innerStep;
  const index = Math.max(0, steps.findIndex((s) => s.id === currentId));
  const current = steps[index];

  const [innerDone, setInnerDone] = React.useState(false);
  const done = completedProp ?? innerDone;

  // 已到达过的最远步骤；之前的步骤可从清单直接回看
  const [reached, setReached] = React.useState(index);
  React.useEffect(() => setReached((r) => Math.max(r, index)), [index]);
  const [skipped, setSkipped] = React.useState<Set<string>>(() => new Set());

  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<null | "validating" | "submitting">(null);
  const [direction, setDirection] = React.useState(1);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);

  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    headingRef.current?.focus({ preventScroll: true });
  }, [currentId, done]);

  const go = (nextIndex: number) => {
    const target = steps[nextIndex];
    if (!target) return;
    setError(null);
    setDirection(nextIndex >= index ? 1 : -1);
    moved.current = true;
    if (stepProp === undefined) setInnerStep(target.id);
    onStepChange?.(target.id);
  };

  const finish = async () => {
    const result = onComplete?.();
    if (result && typeof (result as Promise<void>).then === "function") {
      setBusy("submitting");
      try {
        await result;
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : "提交没有成功，请稍后再试");
        return;
      } finally {
        setBusy(null);
      }
    }
    moved.current = true;
    if (completedProp === undefined) setInnerDone(true);
  };

  const next = async () => {
    if (busy || !current) return;
    if (current.validate) {
      let message: string | null | undefined;
      const result = current.validate();
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setBusy("validating");
        try {
          message = await result;
        } catch (e) {
          message = e instanceof Error && e.message ? e.message : "校验没有完成，请稍后再试";
        } finally {
          setBusy(null);
        }
      } else {
        message = result as string | null | undefined;
      }
      if (message) {
        setError(message);
        return;
      }
    }
    setSkipped((prev) => {
      if (!prev.has(current.id)) return prev;
      const n = new Set(prev);
      n.delete(current.id);
      return n;
    });
    if (index === steps.length - 1) await finish();
    else go(index + 1);
  };

  const skip = () => {
    if (!current?.optional || busy) return;
    setSkipped((prev) => new Set(prev).add(current.id));
    onSkip?.(current.id);
    if (index === steps.length - 1) void finish();
    else go(index + 1);
  };

  const isLast = index === steps.length - 1;
  const btn = "ui-btn h-9 gap-1.5 rounded-[8px] px-3.5 text-xs";

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-4xl px-4 py-6 @3xl:py-10">
        {(title || description) && (
          <header className="mb-5">
            {title && <H className="text-lg font-semibold tracking-tight text-fg @2xl:text-xl">{title}</H>}
            {description && <p className="mt-1 text-xs text-fg-secondary">{description}</p>}
          </header>
        )}
        <div className="grid overflow-hidden rounded-panel border border-line bg-surface @2xl:grid-cols-[220px_1fr]">
          <nav aria-label={labels.steps} className="border-b border-line bg-surface-2 p-3 @2xl:border-r @2xl:border-b-0 @2xl:p-4">
            <p className="mb-2 px-1 font-mono-num text-[11px] text-fg-muted">
              {done ? labels.done : `第 ${index + 1} 步，共 ${steps.length} 步`}
            </p>
            <ol className="flex gap-1 overflow-x-auto @2xl:flex-col @2xl:overflow-visible">
              {steps.map((s, i) => {
                const isCurrent = !done && i === index;
                // 到达过的最远一步本身还没提交，不算完成
                const isDone = done || (i !== index && i < reached && !skipped.has(s.id));
                const reachable = !done && i <= reached && !busy;
                return (
                  <li key={s.id} className="shrink-0 @2xl:shrink">
                    <button
                      type="button"
                      disabled={!reachable}
                      aria-current={isCurrent ? "step" : undefined}
                      onClick={() => i !== index && go(i)}
                      className={cn(
                        "flex min-h-10 w-full items-center gap-2.5 rounded-[8px] px-2 text-left text-xs outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                        reachable ? "cursor-pointer" : "cursor-default",
                        isCurrent ? "bg-surface font-medium text-fg shadow-panel ring-1 ring-line" : isDone ? "text-fg" : "text-fg-muted",
                        reachable && !isCurrent && "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-5 shrink-0 items-center justify-center rounded-pill border font-mono-num text-[10px] transition-colors duration-200",
                          isDone
                            ? "border-accent bg-accent text-accent-fg"
                            : isCurrent
                              ? "border-accent text-accent"
                              : "border-line-strong"
                        )}
                      >
                        {isDone ? <Check className="size-3" /> : i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate">{s.title}</span>
                        {(s.optional || skipped.has(s.id)) && (
                          <span className="block text-[10px] font-normal text-fg-muted">
                            {skipped.has(s.id) ? "已跳过" : labels.optional}
                          </span>
                        )}
                      </span>
                      {isDone && <span className="sr-only">（已完成）</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
            {/* 进度条只改 scaleX */}
            <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-pill bg-well">
              <div
                className="h-full w-full origin-left rounded-pill bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ transform: `scaleX(${done ? 1 : index / steps.length})` }}
              />
            </div>
          </nav>

          <div className="flex min-h-[320px] min-w-0 flex-col p-5 @2xl:p-6">
            {done ? (
              <motion.div
                key="done"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={EASE_OUT}
                className="flex flex-1 flex-col items-center justify-center gap-3 text-center"
              >
                <span aria-hidden="true" className="inline-flex size-10 items-center justify-center rounded-pill bg-success-soft text-success">
                  <Check className="size-5" />
                </span>
                <SubH ref={headingRef} tabIndex={-1} className="text-base font-semibold text-fg outline-none">
                  {labels.done}
                </SubH>
                {doneContent}
              </motion.div>
            ) : (
              current && (
                <>
                  <motion.div
                    key={current.id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={EASE_OUT}
                    className="flex-1"
                  >
                    <SubH ref={headingRef} tabIndex={-1} className="text-base font-semibold text-fg outline-none">
                      {current.title}
                    </SubH>
                    {current.description && <p className="mt-1 text-xs text-fg-secondary">{current.description}</p>}
                    <div className="mt-5">{current.content}</div>
                  </motion.div>

                  <div aria-live="polite" className="min-h-5 pt-3">
                    {error && (
                      <p role="alert" className="text-xs text-danger">
                        {error}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    {index > 0 && (
                      <button type="button" onClick={() => go(index - 1)} disabled={Boolean(busy)} className={cn(btn, "ui-btn-default")}>
                        {labels.back}
                      </button>
                    )}
                    <span className="flex-1" />
                    {current.optional && (
                      <button
                        type="button"
                        onClick={skip}
                        disabled={Boolean(busy)}
                        className="h-9 cursor-pointer rounded-[8px] px-3 text-xs text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                      >
                        {labels.skip}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={next}
                      disabled={Boolean(busy)}
                      aria-busy={busy ? true : undefined}
                      className={cn(btn, "ui-btn-accent")}
                    >
                      {busy && <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />}
                      {busy === "validating"
                        ? labels.validating
                        : busy === "submitting"
                          ? labels.submitting
                          : isLast
                            ? labels.finish
                            : labels.next}
                    </button>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
