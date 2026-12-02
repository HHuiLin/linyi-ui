"use client";

import * as React from "react";
import { highlightCodeHtml } from "@/lib/highlight-code";

export interface CodeViewerProps {
  code: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
}

/**
 * 源码上色。详情页优先用构建时写好的 HTML；这里留给还要随参数变的那一段。
 */
export function CodeViewer({
  code,
  showLineNumbers = true,
  maxHeightClass = "max-h-[480px]",
}: CodeViewerProps) {
  const html = React.useMemo(() => highlightCodeHtml(code, showLineNumbers), [code, showLineNumbers]);

  return (
    <pre
      className={`p-4 font-mono-num text-xs leading-relaxed overflow-x-auto overflow-y-auto ${maxHeightClass}`}
      style={{ color: "#E6E4DC" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function HighlightedCode({
  html,
  maxHeightClass = "max-h-[480px]",
}: {
  html: string;
  maxHeightClass?: string;
}) {
  return (
    <pre
      className={`p-4 font-mono-num text-xs leading-relaxed overflow-x-auto overflow-y-auto ${maxHeightClass}`}
      style={{ color: "#E6E4DC" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
