"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  X,
  CheckCircle2,
  CloudUpload,
  Music2,
  Terminal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  INSTANT_TRANSITION,
  SPRING_CONTINUITY,
  SPRING_PROGRESS,
  SPRING_SNAPPY,
  swapIconRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";

export type DynamicIslandMode = "build" | "audio" | "sync";

export interface DynamicIslandProps {
  mode?: DynamicIslandMode;
  defaultOpen?: boolean;
  compact?: boolean;
  className?: string;
}

interface ModeCopy {
  compactTitle: string;
  expandedTitle: string;
  subtitle: string;
  doneText: string;
  pausedText: string;
}

const MODE_COPY: Record<DynamicIslandMode, ModeCopy> = {
  build: {
    compactTitle: "生产构建中",
    expandedTitle: "正在构建 Linyi UI",
    subtitle: "编译 46 项组件与样式表",
    doneText: "生产构建完成 · 1.9s",
    pausedText: "已中止当前构建任务",
  },
  audio: {
    compactTitle: "正在播放",
    expandedTitle: "Warm Paper Ambient",
    subtitle: "Linyi Studio · 无损音频",
    doneText: "本曲播放结束",
    pausedText: "音频已暂停",
  },
  sync: {
    compactTitle: "云端同步",
    expandedTitle: "设计令牌同步至远端",
    subtitle: "已上传 14 / 18 个配置分片",
    doneText: "全部配置已同步",
    pausedText: "同步任务已暂停",
  },
};

export function DynamicIsland({
  mode = "build",
  defaultOpen = false,
  compact = false,
  className,
}: DynamicIslandProps) {
  const reduce = !!useReducedMotion();
  const iconSwap = swapIconRecipe(reduce);
  const textSwap = swapTextRecipe(reduce);
  const [open, setOpen] = React.useState(defaultOpen);
  const [running, setRunning] = React.useState(true);
  const [progress, setProgress] = React.useState(64);
  const [cancelled, setCancelled] = React.useState(false);

  React.useEffect(() => {
    setRunning(true);
    setCancelled(false);
    setProgress(mode === "audio" ? 42 : mode === "sync" ? 76 : 64);
  }, [mode]);

  React.useEffect(() => {
    if (!running || cancelled || progress >= 100) return;
    const step = mode === "audio" ? 2 : 6;
    const intervalMs = mode === "audio" ? 700 : 520;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          return mode === "audio" ? 0 : 100;
        }
        return prev + step;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [running, cancelled, progress, mode]);

  const copy = MODE_COPY[mode];
  const isDone = mode !== "audio" && progress >= 100 && !cancelled;

  const handleRestart = () => {
    setCancelled(false);
    setProgress(12);
    setRunning(true);
  };

  const handleCancelOrToggle = () => {
    if (mode === "build") {
      if (cancelled || isDone) {
        handleRestart();
      } else {
        setCancelled(true);
        setRunning(false);
      }
      return;
    }
    if (isDone) {
      handleRestart();
    } else {
      setRunning((r) => !r);
    }
  };

  const renderIcon = () => {
    if (isDone) {
      return <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />;
    }
    if (mode === "audio") {
      return <Music2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />;
    }
    if (mode === "sync") {
      return <CloudUpload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />;
    }
    return <Terminal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />;
  };

  const compactWidth = compact ? 168 : 196;
  const expandedWidth = compact ? 252 : 348;

  const iconKey = isDone ? "done" : mode;
  const headerTitle = open ? copy.expandedTitle : isDone ? "已完成" : cancelled ? "已取消" : copy.compactTitle;

  return (
    <motion.div
      data-slot="dynamic-island"
      data-state={open ? "open" : "closed"}
      animate={{
        width: open ? expandedWidth : compactWidth,
        borderRadius: open ? 22 : 999,
      }}
      transition={reduce ? INSTANT_TRANSITION : SPRING_CONTINUITY}
      role="region"
      aria-label="灵动岛状态面板"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
        }
      }}
      className={cn(
        "overflow-hidden border border-white/12 bg-[var(--code-surface-bg)] text-[var(--code-surface-fg)] shadow-dialog",
        className
      )}
    >
      {/* Top Toggle Trigger Row */}
      <button
        type="button"
        onClick={() => {
          playSound("tap", { pitch: open ? 0.92 : 1.06, volume: 0.45 });
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.04] active:bg-white/[0.07]"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-white/10">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={iconKey} {...iconSwap} className="inline-flex items-center justify-center">
                {renderIcon()}
              </motion.span>
            </AnimatePresence>
          </span>
          <div className="min-w-0">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={headerTitle}
                {...textSwap}
                className="truncate text-xs font-medium leading-tight"
              >
                {headerTitle}
              </motion.div>
            </AnimatePresence>
            {open && (
              <div className="mt-0.5 truncate text-[10px] text-white/60">
                {cancelled ? copy.pausedText : isDone ? copy.doneText : running ? copy.subtitle : copy.pausedText}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1.5">
          {!open && (
            <span className="font-mono-num text-[10px] text-white/70">
              {cancelled ? "--" : `${progress}%`}
            </span>
          )}
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/75">
            {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </span>
        </div>
      </button>

      {/* Expanded Control Surface */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="island-expanded-body"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={
              reduce
                ? { opacity: 1, transition: FADE_REDUCED_IN }
                : { opacity: 1, height: "auto", transition: SPRING_SNAPPY }
            }
            exit={
              reduce
                ? { opacity: 0, transition: FADE_REDUCED_OUT }
                : { opacity: 0, height: 0, transition: EASE_LEAVE }
            }
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-white/10 px-3.5 pb-3.5 pt-2.5">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono-num text-[10px] text-white/65">
                  <span>
                    {cancelled
                      ? "任务已停止"
                      : isDone
                        ? "状态正常"
                        : running
                          ? mode === "audio"
                            ? "01:42 / 03:58"
                            : "进度实时更新"
                          : "已暂停"}
                  </span>
                  <span>{cancelled ? "0%" : `${progress}%`}</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={cancelled ? 0 : progress}
                  aria-label="当前任务进度"
                  className="h-1.5 w-full overflow-hidden rounded-full bg-white/12"
                >
                  <motion.div
                    animate={{ scaleX: cancelled ? 0 : progress / 100 }}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_PROGRESS}
                    className={cn(
                      "h-full w-full origin-left rounded-full",
                      isDone ? "bg-success" : "bg-accent"
                    )}
                  />
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-[10px] text-white/50">
                  {mode === "build" ? "TARGET · PROD" : mode === "audio" ? "24-BIT · 48KHZ" : "EDGE · SYNC"}
                </span>

                <div className="flex items-center gap-1.5">
                  {mode === "build" ? (
                    <>
                      <button
                        type="button"
                        onClick={handleRestart}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill bg-white/10 px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-white/18"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>重试</span>
                      </button>
                      {!cancelled && !isDone && (
                        <button
                          type="button"
                          onClick={handleCancelOrToggle}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill bg-accent px-2.5 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                        >
                          <X className="h-3 w-3" />
                          <span>取消</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleRestart}
                        aria-label="重新开始"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-pill bg-white/10 text-white transition-colors hover:bg-white/18"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelOrToggle}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill bg-accent px-3 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                      >
                        {running && !isDone ? (
                          <>
                            <Pause className="h-3 w-3" />
                            <span>暂停</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" />
                            <span>{isDone ? "重新开始" : "继续"}</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
