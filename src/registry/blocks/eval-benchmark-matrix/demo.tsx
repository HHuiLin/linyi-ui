"use client";

import { useState } from "react";
import { EvalBenchmarkMatrix, type EvalModelColumn } from "./component";

const MODELS: EvalModelColumn[] = [
  {
    id: "north",
    name: "北窗",
    output: "釉色近雨过天青，口沿有一圈浅褐。适合写成短展签。",
    firstTokenMs: 420,
    tokensPerSecond: 38,
    cost: 0.0124,
  },
  {
    id: "rain",
    name: "听雨",
    output: "天青偏灰，开片细。建议同时写上口径，避免只谈颜色。",
    firstTokenMs: 610,
    tokensPerSecond: 27,
    cost: 0.0098,
  },
  {
    id: "ink",
    name: "砚边",
    output: "先写器物名，再写釉色和支钉。句子短，方便贴在展柜上。",
    firstTokenMs: 280,
    tokensPerSecond: 52,
    cost: 0.0061,
  },
];

export function EvalBenchmarkMatrixDemo({ compact = false }: { compact?: boolean }) {
  const [scores, setScores] = useState<Record<string, number>>({ north: 4 });
  return (
    <EvalBenchmarkMatrix
      prompt="用三句话写一件天青釉洗的展签，不要夸张。"
      models={compact ? MODELS.slice(0, 2) : MODELS}
      scores={scores}
      onScore={(id, score) => setScores((prev) => ({ ...prev, [id]: score }))}
    />
  );
}
