"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { MarkdownRenderer } from "./component";

const SAMPLE_MARKDOWN = `## 阶段 3 构建校验报告

已完成业务复合组件与图表套件的语义令牌对齐，具体覆盖如下：

- [x] **零裸色值**：全部图表自动消费 \`--chart-1..8\` 调色盘
- [x] **无障碍安全**：详情见 [Linyi UI 设计规范](https://linyiui.cn)

| 组件名称 | 目录 | 状态 |
| --- | :---: | ---: |
| DataTable | blocks | 100% |
| BarChart | motion | 100% |
| MarkdownRenderer | agents | 100% |

\`\`\`tsx src/app/page.tsx
export function StatusSummary({ total }: { total: number }) {
  return <span className="font-mono-num">已验证 {total} 项组件</span>;
}
\`\`\`

> 流式追加内容时仅增量更新尾部块，历史代码块与表格保持稳定不闪烁。`;

const COMPACT_MARKDOWN = `### 构建摘要

已自动对齐 \`--chart-1..8\` 与安全链接过滤：

- 支持流式无闪烁渲染与 **GFM 表格**
- 自动复用 \`CodeBlock\` 复制能力

\`\`\`ts
const status = "ready";
\`\`\``;

export function MarkdownRendererDemo({
  streaming = false,
  compact = false,
}: {
  streaming?: boolean;
  compact?: boolean;
}) {
  const fullText = compact ? COMPACT_MARKDOWN : SAMPLE_MARKDOWN;
  const [cursor, setCursor] = React.useState(streaming ? 0 : fullText.length);
  const [isPlaying, setIsPlaying] = React.useState(streaming);

  React.useEffect(() => {
    if (streaming) {
      setCursor(0);
      setIsPlaying(true);
    } else {
      setCursor(fullText.length);
      setIsPlaying(false);
    }
  }, [streaming, fullText.length]);

  React.useEffect(() => {
    if (!isPlaying) return;
    if (cursor >= fullText.length) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setCursor((c) => Math.min(fullText.length, c + 6));
    }, 32);
    return () => window.clearTimeout(id);
  }, [isPlaying, cursor, fullText.length]);

  const visibleText = fullText.slice(0, cursor);

  return (
    <div
      className={
        compact
          ? "w-full max-w-[300px] rounded-[14px] border border-line-strong bg-surface p-3"
          : "w-full max-w-[540px] rounded-[16px] border border-line-strong bg-surface p-4 shadow-panel"
      }
    >
      {!compact && (
        <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
          <span className="font-mono-num text-[11px] text-fg-muted">
            {isPlaying ? "流式输出中..." : "渲染完成"}
          </span>
          <button
            type="button"
            onClick={() => {
              setCursor(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 text-[11px] text-fg-secondary transition-colors cursor-pointer hover:bg-surface-hover hover:text-fg"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>重放流式输出</span>
          </button>
        </div>
      )}

      <MarkdownRenderer
        content={visibleText}
        streaming={isPlaying}
        compact={compact}
      />
    </div>
  );
}
