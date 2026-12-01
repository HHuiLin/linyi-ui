"use client";

import { WordRotate } from "./component";

export interface WordRotateDemoProps {
  interval?: number;
  compact?: boolean;
}

const WORDS = ["设置面板", "数据表格", "对话工作台", "定价页"];

export function WordRotateDemo({ interval = 2400, compact = false }: WordRotateDemoProps) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="text-2xl font-semibold tracking-tight text-fg">
        十分钟搭好一个
        <WordRotate words={WORDS} interval={interval} className="ml-1.5 text-accent" />
      </p>
      {!compact && <p className="text-xs text-fg-muted">离开视口时暂停，读屏一次读出全部词。</p>}
    </div>
  );
}
