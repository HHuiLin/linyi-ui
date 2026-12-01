"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface EvalModelColumn {
  id: string;
  name: string;
  output: string;
  /** 首字延迟，毫秒 */
  firstTokenMs: number;
  /** 每秒输出字数 */
  tokensPerSecond: number;
  /** 单次成本，元 */
  cost: number;
}

export interface EvalBenchmarkMatrixProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  /** 同一条提示词 */
  prompt?: string;
  models?: EvalModelColumn[];
  /** 受控：人工评分，1 到 5 */
  scores?: Record<string, number>;
  defaultScores?: Record<string, number>;
  onScore?: (modelId: string, score: number) => void;
}

/**
 * 多模型评测对比：同一提示词下并排输出，附首字延迟、吞吐、成本，以及 1 到 5 的人工评分。
 */
export function EvalBenchmarkMatrix({
  prompt = "",
  models = [],
  scores: scoresProp,
  defaultScores = {},
  onScore,
  className,
  ...props
}: EvalBenchmarkMatrixProps) {
  const [inner, setInner] = React.useState(defaultScores);
  const scores = scoresProp ?? inner;

  const rate = (modelId: string, score: number) => {
    if (scoresProp === undefined) setInner((prev) => ({ ...prev, [modelId]: score }));
    onScore?.(modelId, score);
  };

  return (
    <section className={cn("min-w-0 space-y-3", className)} {...props}>
      <div className="rounded-panel border border-line bg-surface px-4 py-3">
        <p className="text-[11px] text-fg-muted">提示词</p>
        <p className="mt-1 text-sm leading-relaxed text-fg">{prompt || "还没有提示词"}</p>
      </div>
      {models.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line py-10 text-center text-sm text-fg-muted">还没有模型输出</p>
      ) : (
        <div className="min-w-0 overflow-x-auto" tabIndex={0} aria-label="模型对比">
          <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3">
            {models.map((model) => (
              <article key={model.id} className="flex min-w-0 flex-col gap-3 rounded-panel border border-line bg-surface p-3">
                <h3 className="text-sm font-medium text-fg">{model.name}</h3>
                <p className="min-h-16 flex-1 text-sm leading-relaxed text-fg-secondary">{model.output}</p>
                <dl className="grid grid-cols-3 gap-2 border-t border-line pt-3 font-mono-num text-[11px]">
                  <div>
                    <dt className="text-fg-muted">首字</dt>
                    <dd className="text-fg">{model.firstTokenMs} ms</dd>
                  </div>
                  <div>
                    <dt className="text-fg-muted">吞吐</dt>
                    <dd className="text-fg">{model.tokensPerSecond} 字/秒</dd>
                  </div>
                  <div>
                    <dt className="text-fg-muted">成本</dt>
                    <dd className="text-fg">¥{model.cost.toFixed(4)}</dd>
                  </div>
                </dl>
                <div role="radiogroup" aria-label={`${model.name} 评分`} className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((score) => {
                    const checked = scores[model.id] === score;
                    return (
                      <button
                        key={score}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={`${model.name} ${score} 分`}
                        onClick={() => rate(model.id, score)}
                        className={cn(
                          "h-8 w-8 rounded-control border text-xs font-mono-num outline-none focus-visible:ring-2 focus-visible:ring-accent",
                          checked ? "border-accent bg-accent-soft text-fg" : "border-line text-fg-secondary"
                        )}
                      >
                        {score}
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
