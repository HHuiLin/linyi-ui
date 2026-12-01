"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ChainOfThought, type ThoughtStatus, type ThoughtStep } from "./component";

export interface ChainOfThoughtDemoProps {
  status?: ThoughtStatus | "auto";
  compact?: boolean;
}

const PLAN = [
  { id: "read", title: "读取需求与现有组件清单", detail: "找到 3 个相近组件：抽屉面板、对话框、气泡浮层。" },
  { id: "compare", title: "对比交互差异", detail: "新组件需要多档停靠与下拉关闭，现有抽屉不支持。" },
  { id: "draft", title: "拟定属性接口", detail: "snapPoints、snapPoint、dismissible，均可受控。" },
  { id: "check", title: "核对无障碍与减弱动效", detail: "焦点陷阱复用 Dialog，拖拽只写 transform。" },
];

export function ChainOfThoughtDemo({ status = "auto", compact = false }: ChainOfThoughtDemoProps) {
  const [step, setStep] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const auto = status === "auto";

  React.useEffect(() => {
    if (!auto) return;
    setStep(0);
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= PLAN.length) {
          window.clearInterval(id);
          return s;
        }
        return s + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [auto, run]);

  const current: ThoughtStatus = auto ? (step >= PLAN.length ? "done" : "streaming") : status;
  const steps: ThoughtStep[] = (compact ? PLAN.slice(0, 3) : PLAN).map((p, i) => ({
    ...p,
    status:
      current === "done" ? "done" : current === "error" && i === 1 ? "error" : i < step ? "done" : i === step && current === "streaming" ? "active" : "pending",
  }));

  return (
    <div className="w-full max-w-[400px] space-y-2">
      <ChainOfThought
        status={current}
        steps={steps}
        summary={PLAN[Math.min(step, PLAN.length - 1)].title}
        durationMs={PLAN.length * 1100}
      />
      {auto && !compact && (
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-2.5 text-[11px]"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          重新演示
        </button>
      )}
    </div>
  );
}
