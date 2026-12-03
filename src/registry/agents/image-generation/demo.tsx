"use client";

import * as React from "react";
import { ImageGeneration, type ImageGenerationStatus } from "./component";

const TOTAL = 30;
const PROMPT = "清晨的江边，远山、薄雾和一轮朱红的太阳";

/** 演示用的「生成结果」：用图表色板拼一幅远山日出，不加载外部图片 */
function Artwork() {
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ig-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-chart-5)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--color-surface)" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#ig-sky)" />
      <circle cx="270" cy="150" r="46" fill="var(--color-chart-1)" opacity="0.9" />
      <path d="M0 250 L70 180 L130 230 L210 150 L300 240 L360 200 L400 230 L400 400 L0 400 Z" fill="var(--color-chart-3)" opacity="0.55" />
      <path d="M0 290 L90 230 L170 280 L250 220 L330 280 L400 250 L400 400 L0 400 Z" fill="var(--color-chart-2)" opacity="0.75" />
      <rect y="320" width="400" height="80" fill="var(--color-chart-4)" opacity="0.35" />
      <path d="M40 350 H140 M200 362 H330 M90 378 H220" stroke="var(--color-surface)" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export interface ImageGenerationDemoProps {
  outcome?: "success" | "failure";
  showSteps?: boolean;
  compact?: boolean;
}

export function ImageGenerationDemo({ outcome = "success", showSteps = true, compact = false }: ImageGenerationDemoProps) {
  const [status, setStatus] = React.useState<ImageGenerationStatus>("queued");
  const [step, setStep] = React.useState(0);
  const [queue, setQueue] = React.useState(2);
  const [run, setRun] = React.useState(0);

  const restart = React.useCallback(() => {
    setStatus("queued");
    setStep(0);
    setQueue(2);
    setRun((r) => r + 1);
  }, []);

  // 排队 → 逐步生成 → 细化 → 完成（或中途失败）
  React.useEffect(() => {
    if (status === "queued") {
      const timer = window.setTimeout(() => {
        if (queue > 1) setQueue((q) => q - 1);
        else setStatus("generating");
      }, 700);
      return () => window.clearTimeout(timer);
    }
    if (status === "generating") {
      const timer = window.setTimeout(() => {
        const next = step + 1;
        if (outcome === "failure" && next >= 18) {
          setStatus("failed");
          return;
        }
        setStep(next);
        if (next >= TOTAL - 4) setStatus("refining");
      }, 150);
      return () => window.clearTimeout(timer);
    }
    if (status === "refining") {
      const timer = window.setTimeout(() => {
        if (step < TOTAL) setStep(step + 1);
        else setStatus("done");
      }, 220);
      return () => window.clearTimeout(timer);
    }
    if (status === "done" || status === "failed") {
      if (compact) {
        const timer = window.setTimeout(restart, 2600);
        return () => window.clearTimeout(timer);
      }
    }
  }, [status, step, queue, outcome, compact, restart, run]);

  return (
    <div className={compact ? "flex w-full justify-center" : "flex w-full justify-center"}>
      <ImageGeneration
        status={status}
        step={showSteps ? step : undefined}
        totalSteps={showSteps ? TOTAL : undefined}
        queuePosition={queue}
        prompt={PROMPT}
        alt="远山日出，江面上有几道晨光"
        error={outcome === "failure" ? "显存不足，生成中断" : undefined}
        size={compact ? "sm" : "md"}
        resolution={compact ? null : "1024 × 1024"}
        onCancel={() => setStatus("cancelled")}
        onRetry={restart}
        onRegenerate={restart}
      >
        <Artwork />
      </ImageGeneration>
    </div>
  );
}
