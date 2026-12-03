"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH, SPRING_SNAPPY, rollRecipe, staggerDelay, swapIconRecipe, swapTextRecipe } from "@/lib/motion";
import { TextScramble } from "@/registry/motion/text-scramble/component";

export type AgentWaitPhase = "idle" | "thinking" | "searching" | "calling" | "writing";
export type AgentWaitTransition = "swap" | "scramble" | "cascade";

const DEFAULT_LABELS: Record<Exclude<AgentWaitPhase, "idle">, string> = {
  thinking: "正在思考",
  searching: "正在检索",
  calling: "正在调用工具",
  writing: "正在撰写",
};

const MIN_INTERVAL = 600;

export const agentWaitStatesVariants = cva(
  "relative inline-flex max-w-full items-center text-fg-secondary",
  {
    variants: {
      size: {
        sm: "h-6 gap-2 text-xs",
        md: "h-8 gap-2.5 text-sm",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export interface AgentWaitStatesProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof agentWaitStatesVariants> {
  /** 当前在等什么：思考、检索、调用工具、写作；idle 时只占位不动 */
  phase?: AgentWaitPhase;
  /** 覆盖当前状态的默认文案 */
  label?: string;
  /** 同一状态内轮换的短语，传了就盖过 label */
  phrases?: string[];
  /** 短语轮换间隔，毫秒，最小 600 */
  interval?: number;
  /** 补充说明，例如工具名；调用工具时显示在文案后面 */
  detail?: string;
  /** 计数：检索时是来源数，写作时是已写字数 */
  count?: number;
  /** 计时起点（毫秒时间戳）。不传时每次换状态从零算 */
  startedAt?: number;
  /** 是否显示已用时；默认只在调用工具时显示 */
  showElapsed?: boolean;
  /** 换文案的方式：淡换、逐字乱码、逐字弹入 */
  transition?: AgentWaitTransition;
}

function formatElapsed(ms: number) {
  const seconds = Math.max(0, ms) / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)} 秒`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes} 分 ${String(Math.floor(seconds % 60)).padStart(2, "0")} 秒`;
}

function countText(phase: AgentWaitPhase, count: number | undefined) {
  if (count === undefined) return "";
  if (phase === "searching") return `已找到 ${count} 个来源`;
  if (phase === "writing") return `已写 ${count} 字`;
  return "";
}

/** 页面切到后台时返回 false，回来再变 true */
function usePageVisible() {
  const [visible, setVisible] = React.useState(true);
  React.useEffect(() => {
    const update = () => setVisible(document.visibilityState !== "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

/* ---------- 指示器：每种等待一种节奏 ---------- */

function ThinkingDot({ running, reduce }: { running: boolean; reduce: boolean }) {
  return (
    <motion.span
      className="block size-2 rounded-full bg-accent"
      animate={
        running
          ? reduce
            ? { opacity: [0.4, 1, 0.4] }
            : { opacity: [0.4, 1, 0.4], scale: [0.7, 1, 0.7] }
          : { opacity: 0.7, scale: 1 }
      }
      transition={running ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
    />
  );
}

/** 五根竖条，亮点从左扫到右再扫回来 */
function SearchBars({ running, reduce }: { running: boolean; reduce: boolean }) {
  const STEPS = 8;
  const times = Array.from({ length: STEPS + 1 }, (_, k) => k / STEPS);
  return (
    <span className="flex h-3.5 items-center gap-[2px]">
      {Array.from({ length: 5 }, (_, i) => {
        const values = times.map((_, k) => {
          const pos = k <= 4 ? k : STEPS - k;
          const gap = Math.abs(pos - i);
          return gap === 0 ? 1 : gap === 1 ? 0.55 : 0.25;
        });
        return (
          <motion.span
            key={i}
            className="block h-full w-[2px] rounded-pill bg-accent"
            animate={running ? { opacity: values } : { opacity: reduce ? 0.6 : 0.35 }}
            transition={running ? { duration: 1.2, times, repeat: Infinity, ease: "linear" } : { duration: 0 }}
          />
        );
      })}
    </span>
  );
}

/** 三乘三点阵，按阅读顺序错开起伏 */
function ToolGrid({ running, reduce }: { running: boolean; reduce: boolean }) {
  return (
    <span className="grid size-3.5 grid-cols-3 gap-[1.5px]">
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className="block rounded-[1px] bg-accent"
          animate={
            running
              ? reduce
                ? { opacity: [0.35, 0.85, 0.35] }
                : { opacity: [0.28, 1, 0.28], scale: [0.72, 1, 0.72] }
              : { opacity: 0.45, scale: 1 }
          }
          transition={
            running ? { duration: 1.55, repeat: Infinity, ease: "easeInOut", delay: i * 0.14 } : { duration: 0 }
          }
        />
      ))}
    </span>
  );
}

/** 三条横线依次伸长再收回，像在落笔 */
function WritingStrokes({ running, reduce }: { running: boolean; reduce: boolean }) {
  return (
    <span className="flex w-3.5 flex-col gap-[2.5px]">
      {[1, 0.75, 0.55].map((width, i) => (
        <motion.span
          key={i}
          className="block h-[2px] origin-left rounded-pill bg-accent"
          style={{ width: `${width * 100}%` }}
          animate={
            running
              ? reduce
                ? { opacity: [0.35, 1, 0.35] }
                : { scaleX: [0.2, 1, 0.2], opacity: [0.5, 1, 0.5] }
              : { scaleX: 1, opacity: 0.6 }
          }
          transition={running ? { duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 } : { duration: 0 }}
        />
      ))}
    </span>
  );
}

/* ---------- 文字 ---------- */

function ShimmerText({ text, running }: { text: string; running: boolean }) {
  return (
    <motion.span
      className="whitespace-nowrap bg-clip-text font-medium text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(110deg, var(--color-fg-muted) 30%, var(--color-fg) 50%, var(--color-fg-muted) 70%)",
        backgroundSize: "200% 100%",
        WebkitBackgroundClip: "text",
      }}
      initial={{ backgroundPosition: "200% 0" }}
      animate={running ? { backgroundPosition: ["200% 0", "-200% 0"] } : { backgroundPosition: "0% 0" }}
      transition={running ? { duration: 1.8, repeat: Infinity, ease: "linear" } : { duration: 0 }}
    >
      {text}
    </motion.span>
  );
}

function CascadeText({ text, reduce }: { text: string; reduce: boolean }) {
  const chars = [...text];
  if (reduce) return <span className="whitespace-nowrap font-medium">{text}</span>;
  return (
    <span className="inline-flex overflow-hidden whitespace-nowrap font-medium">
      {chars.map((ch, i) => (
        <motion.span
          key={`${i}-${ch}`}
          className="inline-block whitespace-pre"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1, transition: { ...SPRING_SNAPPY, delay: staggerDelay(i, chars.length, 0.025, 0.4) } }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** 数字按位上卷 */
function RollingNumber({ value, reduce }: { value: number; reduce: boolean }) {
  const digits = String(value).split("");
  const recipe = rollRecipe(reduce);
  return (
    <span className="inline-flex font-mono-num tabular-nums">
      {digits.map((digit, i) => (
        <span key={digits.length - i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={digit} className="inline-block" {...recipe}>
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/**
 * 代理等待态：还没有真实内容时，告诉用户代理在做哪一类事、等了多久。
 * 只在换状态时播报一次；离开视口或页面隐藏时停掉循环。
 */
export function AgentWaitStates({
  phase = "thinking",
  label,
  phrases,
  interval = 1800,
  detail,
  count,
  startedAt,
  showElapsed,
  transition = "swap",
  size,
  className,
  ...props
}: AgentWaitStatesProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { margin: "80px" });
  const pageVisible = usePageVisible();
  const active = phase !== "idle";
  const running = active && inView && pageVisible;

  // 同一状态内的短语轮换
  const list = React.useMemo(() => {
    if (phrases && phrases.length > 0) return phrases;
    if (!active) return [""];
    return [label ?? DEFAULT_LABELS[phase as Exclude<AgentWaitPhase, "idle">]];
  }, [phrases, label, phase, active]);
  const [phraseIndex, setPhraseIndex] = React.useState(0);
  React.useEffect(() => setPhraseIndex(0), [phase, list]);
  React.useEffect(() => {
    if (!running || list.length < 2) return;
    const timer = window.setInterval(
      () => setPhraseIndex((i) => (i + 1) % list.length),
      Math.max(MIN_INTERVAL, interval)
    );
    return () => window.clearInterval(timer);
  }, [running, list, interval]);
  const text = list[phraseIndex % list.length] ?? "";
  const longest = React.useMemo(() => list.reduce((a, b) => ([...b].length > [...a].length ? b : a), ""), [list]);

  // 已用时：按时间戳算，后台回来不会少算
  const [phaseStart, setPhaseStart] = React.useState(() => Date.now());
  const [now, setNow] = React.useState(phaseStart);
  React.useEffect(() => {
    const at = Date.now();
    setPhaseStart(at);
    setNow(at);
  }, [phase]);
  const timerOn = active && (showElapsed ?? phase === "calling");
  React.useEffect(() => {
    if (!timerOn || !running) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [timerOn, running]);
  const elapsed = now - (startedAt ?? phaseStart);

  // 只在换状态时播报
  const [announcement, setAnnouncement] = React.useState("");
  const detailRef = React.useRef({ detail, count, text });
  detailRef.current = { detail, count, text };
  React.useEffect(() => {
    if (!active) {
      setAnnouncement("");
      return;
    }
    const { detail: d, count: c, text: t } = detailRef.current;
    const parts = [t || DEFAULT_LABELS[phase as Exclude<AgentWaitPhase, "idle">]];
    if (d) parts.push(d);
    const counted = countText(phase, c);
    if (counted) parts.push(counted);
    setAnnouncement(parts.join("，"));
  }, [phase, active]);

  const textRecipe = swapTextRecipe(reduce);
  const iconRecipe = swapIconRecipe(reduce);
  const counted = countText(phase, count);

  const renderText = () => {
    if (transition === "scramble" && !reduce) {
      return (
        <TextScramble trigger="mount" duration={Math.min(760, Math.max(420, [...text].length * 32))} className="whitespace-nowrap font-medium">
          {text}
        </TextScramble>
      );
    }
    if (transition === "cascade") return <CascadeText text={text} reduce={reduce} />;
    return <ShimmerText text={text} running={running && phase === "thinking" && !reduce} />;
  };

  return (
    <div
      ref={rootRef}
      data-phase={phase}
      className={cn(agentWaitStatesVariants({ size }), className)}
      {...props}
    >
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>

      <span aria-hidden="true" className="relative flex size-4 shrink-0 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {active ? (
            <motion.span key={phase} className="flex items-center justify-center" {...iconRecipe}>
              {phase === "thinking" ? <ThinkingDot running={running} reduce={reduce} /> : null}
              {phase === "searching" ? <SearchBars running={running} reduce={reduce} /> : null}
              {phase === "calling" ? <ToolGrid running={running} reduce={reduce} /> : null}
              {phase === "writing" ? <WritingStrokes running={running} reduce={reduce} /> : null}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>

      <motion.span
        aria-hidden="true"
        layout={reduce ? false : "size"}
        transition={SPRING_SMOOTH}
        className="flex min-w-0 items-center gap-1.5 overflow-hidden"
      >
        {/* 按最长短语预留宽度，轮换时不左右抖 */}
        <span className="grid min-w-0">
          <span className="invisible col-start-1 row-start-1 whitespace-nowrap font-medium">{longest}</span>
          <span className="col-start-1 row-start-1 flex min-w-0">
            <AnimatePresence mode="popLayout" initial={false}>
              {active ? (
                <motion.span key={`${phase}-${text}`} className="inline-flex" {...(transition === "swap" ? textRecipe : { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: textRecipe.exit })}>
                  {renderText()}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </span>
        </span>
        {active && phase === "writing" ? (
          <motion.span
            className="-ml-1 inline-block h-[1em] w-[1.5px] bg-fg-secondary"
            animate={running ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
            transition={running ? { duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" } : { duration: 0 }}
          />
        ) : null}
        {active && detail && phase === "calling" ? (
          <span className="truncate rounded-badge bg-well px-1.5 font-mono text-[0.92em] text-fg">{detail}</span>
        ) : null}
        {active && detail && phase !== "calling" ? <span className="truncate text-fg-muted">{detail}</span> : null}
        {active && counted ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-fg-muted">
            <span>{phase === "searching" ? "已找到" : "已写"}</span>
            <RollingNumber value={count ?? 0} reduce={reduce} />
            <span>{phase === "searching" ? "个来源" : "字"}</span>
          </span>
        ) : null}
        {timerOn ? (
          <span className="shrink-0 font-mono-num text-fg-muted tabular-nums">{formatElapsed(elapsed)}</span>
        ) : null}
      </motion.span>
    </div>
  );
}
