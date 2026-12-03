"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, animate, motion, useReducedMotionConfig } from "motion/react";
import { Frown, Loader2, Meh, MessageSquareText, RotateCcw, Smile, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE_PANEL,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE,
  SPRING_MORPH,
  SPRING_SNAPPY,
  panelRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { useTapGuard } from "@/lib/touch";
import { playSound } from "@/lib/sound";

export type FeedbackMood = "bad" | "okay" | "good";

export interface FeedbackData {
  /** 输入框里的文字，去掉首尾空白，不会为空 */
  message: string;
  /** 选了心情时才有 */
  mood?: FeedbackMood;
}

export interface FeedbackWidgetProps {
  /** 发送时调用；可以是异步的，返回前按钮一直显示发送中，抛错进入失败态 */
  onSubmit?: (data: FeedbackData) => void | Promise<void>;
  /** 停在哪个角，也从这个角长出 */
  position?: "bottom-right" | "bottom-left";
  /** 相对最近的定位容器摆放（演示舞台用）；默认贴视口角落 */
  contained?: boolean;
  /** 面板标题，也是触发按钮的名称 */
  title?: string;
  /** 输入框占位文字 */
  placeholder?: string;
  /** 触发按钮上的文字；不传时只显示图标 */
  triggerLabel?: string;
  /** 字数上限 */
  maxLength?: number;
  /** 显示心情三档 */
  showMood?: boolean;
  /** 成功后放提示音 */
  sound?: boolean;
  className?: string;
}

type Phase = "closed" | "form" | "sending" | "success" | "error";

const MOODS: { value: FeedbackMood; label: string; Icon: typeof Smile }[] = [
  { value: "bad", label: "不太好", Icon: Frown },
  { value: "okay", label: "一般", Icon: Meh },
  { value: "good", label: "挺好", Icon: Smile },
];

const AUTO_CLOSE_MS = 1600;

/**
 * 反馈浮窗：角落里的小按钮长成反馈表单，发出后给确认并自己收起，失败保留内容可重试。
 */
export function FeedbackWidget({
  onSubmit,
  position = "bottom-right",
  contained = false,
  title = "帮我们做得更好",
  placeholder = "说说你的想法，或者遇到的问题",
  triggerLabel,
  maxLength = 500,
  showMood = true,
  sound = true,
  className,
}: FeedbackWidgetProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [phase, setPhase] = React.useState<Phase>("closed");
  const [message, setMessage] = React.useState("");
  const [mood, setMood] = React.useState<FeedbackMood | undefined>();
  const [shake, setShake] = React.useState(0);

  const id = React.useId();
  const titleId = `${id}-title`;
  const hintId = `${id}-hint`;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLTextAreaElement>(null);
  const shakeRef = React.useRef<HTMLDivElement>(null);
  const tapGuard = useTapGuard();

  const open = phase !== "closed";
  const sending = phase === "sending";
  const trimmed = message.trim();
  const over = message.length > maxLength;
  const canSend = trimmed.length > 0 && !over && !sending;
  const near = message.length >= maxLength * 0.9;

  const close = React.useCallback(() => {
    setPhase((p) => (p === "sending" ? p : "closed"));
  }, []);

  // 打开后焦点进输入框，关上后回到按钮
  const wasOpen = React.useRef(open);
  React.useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) {
      if (reduce) textRef.current?.focus({ preventScroll: true });
      else {
        const raf = requestAnimationFrame(() => textRef.current?.focus({ preventScroll: true }));
        return () => cancelAnimationFrame(raf);
      }
    } else {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [open, reduce]);

  // 点面板外关闭（发送中除外）
  React.useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  // 无效或失败时横向轻晃一次；减弱动效时只变色
  React.useEffect(() => {
    if (!shake || reduce || !shakeRef.current) return;
    const controls = animate(shakeRef.current, { x: [0, -6, 5, -3, 0] }, { duration: 0.32 });
    return () => controls.stop();
  }, [shake, reduce]);

  // 成功后自动收起并清空
  React.useEffect(() => {
    if (phase !== "success") return;
    const timer = window.setTimeout(() => {
      setPhase("closed");
      setMessage("");
      setMood(undefined);
    }, AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const submit = async () => {
    if (!canSend) {
      if (!trimmed || over) setShake((n) => n + 1);
      return;
    }
    setPhase("sending");
    try {
      await onSubmit?.({ message: trimmed, ...(mood ? { mood } : {}) });
      setPhase("success");
      if (sound) playSound("success");
    } catch {
      setPhase("error");
      setShake((n) => n + 1);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void submit();
    }
  };

  const onMoodKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const current = MOODS.findIndex((m) => m.value === mood);
    const next = MOODS[(current + step + MOODS.length) % MOODS.length];
    setMood(next.value);
    const el = panelRef.current?.querySelector<HTMLElement>(`[data-mood="${next.value}"]`);
    el?.focus();
  };

  const morph = reduce ? FADE_REDUCED_IN : SPRING_MORPH;
  const shellId = `${id}-shell`;
  const right = position === "bottom-right";
  const content = panelRecipe(reduce);
  const label = swapTextRecipe(reduce);

  return (
    <div
      data-slot="feedback-widget"
      data-state={phase}
      className={cn(
        contained ? "absolute" : "fixed",
        "bottom-4 z-40 flex",
        right ? "right-4 justify-end" : "left-4 justify-start",
        className
      )}
    >
      <LayoutGroup id={id}>
        <AnimatePresence initial={false}>
          {!open && (
            <motion.button
              key="trigger"
              ref={triggerRef}
              type="button"
              layoutId={reduce ? undefined : shellId}
              transition={morph}
              initial={reduce ? { opacity: 0 } : undefined}
              animate={reduce ? { opacity: 1 } : undefined}
              exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : undefined}
              aria-haspopup="dialog"
              aria-expanded={false}
              aria-label={triggerLabel ? undefined : title}
              onClick={() => setPhase(phase === "closed" ? "form" : phase)}
              whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
              style={{ borderRadius: 999 }}
              className="flex h-12 min-w-12 items-center justify-center gap-2 bg-fg px-3.5 text-sm font-medium text-fg-inverse shadow-popover outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2"
            >
              <motion.span layoutId={reduce ? undefined : `${shellId}-icon`} transition={morph} className="flex">
                <MessageSquareText className="size-5" aria-hidden />
              </motion.span>
              {triggerLabel && <span>{triggerLabel}</span>}
            </motion.button>
          )}

          {open && (
            <motion.div
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="false"
              aria-labelledby={titleId}
              layoutId={reduce ? undefined : shellId}
              transition={morph}
              initial={reduce ? { opacity: 0 } : undefined}
              animate={reduce ? { opacity: 1 } : undefined}
              exit={reduce ? { opacity: 0, transition: FADE_REDUCED_OUT } : undefined}
              onKeyDown={onKeyDown}
              {...tapGuard.handlers}
              style={{ borderRadius: 22 }}
              className={cn(
                "w-[min(20rem,calc(100vw-2rem))] overflow-hidden border border-line bg-surface shadow-dialog",
                right ? "origin-bottom-right" : "origin-bottom-left"
              )}
            >
              <div className="flex items-center gap-2 px-4 pt-3.5">
                <motion.span layoutId={reduce ? undefined : `${shellId}-icon`} transition={morph} className="flex text-fg-muted">
                  <MessageSquareText className="size-4" aria-hidden />
                </motion.span>
                <h2 id={titleId} className="flex-1 text-sm font-medium text-fg">
                  {title}
                </h2>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={close}
                  disabled={sending}
                  className="flex size-7 items-center justify-center rounded-full text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-40"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                {phase === "success" ? (
                  <motion.div key="done" {...content} role="status" className="flex flex-col items-center gap-2 px-4 pb-6 pt-5 text-center">
                    <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success">
                      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
                        <motion.path
                          d="M5 12.5l4.2 4.2L19 7"
                          stroke="currentColor"
                          strokeWidth={2.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: reduce ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.36, delay: 0.08 }}
                        />
                      </svg>
                    </span>
                    <p className="text-sm font-medium text-fg">已收到，谢谢</p>
                    <p className="text-xs text-fg-muted">我们会认真看每一条</p>
                  </motion.div>
                ) : (
                  <motion.div key="form" {...content} className="px-4 pb-4 pt-3">
                    {showMood && (
                      <div role="radiogroup" aria-label="这次体验怎么样" onKeyDown={onMoodKey} className="mb-3 flex gap-1.5">
                        {MOODS.map(({ value, label: moodLabel, Icon }, index) => {
                          const checked = mood === value;
                          const focusable = checked || (!mood && index === 0);
                          return (
                            <button
                              key={value}
                              type="button"
                              role="radio"
                              aria-checked={checked}
                              aria-label={moodLabel}
                              data-mood={value}
                              tabIndex={focusable ? 0 : -1}
                              disabled={sending}
                              onClick={() => setMood(checked ? undefined : value)}
                              className={cn(
                                "relative flex h-9 flex-1 items-center justify-center rounded-xl text-fg-muted outline-none transition-colors",
                                "hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35",
                                checked && "text-accent"
                              )}
                            >
                              {checked && (
                                <motion.span
                                  aria-hidden
                                  layoutId={reduce ? undefined : `${id}-mood`}
                                  transition={SPRING_SNAPPY}
                                  className="absolute inset-0 rounded-xl bg-accent-soft"
                                />
                              )}
                              <motion.span
                                className="relative flex"
                                animate={{ scale: checked && !reduce ? 1.15 : 1 }}
                                transition={SPRING_SNAPPY}
                              >
                                <Icon className="size-5" aria-hidden />
                              </motion.span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div ref={shakeRef}>
                      <textarea
                        ref={textRef}
                        aria-labelledby={titleId}
                        aria-describedby={hintId}
                        aria-invalid={over || phase === "error" ? true : undefined}
                        placeholder={placeholder}
                        value={message}
                        readOnly={sending}
                        aria-readonly={sending || undefined}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (phase === "error") setPhase("form");
                        }}
                        rows={4}
                        className={cn(
                          "block w-full resize-none rounded-xl border bg-well px-3 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-muted",
                          "focus-visible:border-accent-border focus-visible:ring-2 focus-visible:ring-accent/20 read-only:opacity-60",
                          over || phase === "error" ? "border-danger-border" : "border-line"
                        )}
                      />
                    </div>

                    <div className="mt-1.5 flex min-h-5 items-center justify-between gap-2 text-xs">
                      <span id={hintId} className="text-fg-muted">
                        {!trimmed ? "写点什么才能发送" : over ? `超出 ${message.length - maxLength} 字` : "⌘ 回车发送"}
                      </span>
                      <span aria-hidden className={cn("tabular-nums", over ? "text-danger" : near ? "text-warning" : "text-fg-muted")}>
                        {message.length}/{maxLength}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {phase === "error" && (
                        <motion.div
                          role="alert"
                          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                          animate={{ opacity: 1, y: 0, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
                          exit={{ opacity: 0, transition: EASE_LEAVE_PANEL }}
                          className="mt-2 rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs text-danger"
                        >
                          没发出去，内容已保留，可以重试
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={close}
                        disabled={sending}
                        className="h-9 rounded-full px-3.5 text-sm text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-40"
                      >
                        取消
                      </button>
                      <motion.button
                        type="button"
                        layout={reduce ? false : "size"}
                        transition={SPRING_SNAPPY}
                        onClick={() => void submit()}
                        aria-disabled={!canSend}
                        aria-busy={sending || undefined}
                        whileTap={reduce || !canSend ? undefined : { scale: PRESS_SCALE }}
                        className={cn(
                          "flex h-9 items-center gap-1.5 overflow-hidden rounded-full bg-accent px-4 text-sm font-medium text-accent-fg outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2",
                          !canSend && !sending && "opacity-50"
                        )}
                      >
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span key={phase} {...label} className="flex items-center gap-1.5 whitespace-nowrap">
                            {sending ? (
                              <>
                                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                                发送中
                              </>
                            ) : phase === "error" ? (
                              <>
                                <RotateCcw className="size-4" aria-hidden />
                                重试
                              </>
                            ) : (
                              "发送"
                            )}
                          </motion.span>
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}
