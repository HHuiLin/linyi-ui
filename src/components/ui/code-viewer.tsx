"use client";

import * as React from "react";

interface CodeToken {
  type: "plain" | "keyword" | "string" | "comment" | "number" | "tag" | "type";
  text: string;
}

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "default",
  "function",
  "return",
  "const",
  "let",
  "var",
  "type",
  "interface",
  "extends",
  "implements",
  "if",
  "else",
  "for",
  "of",
  "in",
  "while",
  "switch",
  "case",
  "break",
  "new",
  "async",
  "await",
  "true",
  "false",
  "null",
  "undefined",
  "as",
  "readonly",
]);

const TOKEN_COLORS: Record<CodeToken["type"], string> = {
  plain: "#E6E4DC",
  keyword: "#DA523B",
  string: "#7CD3BA",
  comment: "#77746C",
  number: "#E8B973",
  tag: "#9CC2F5",
  type: "#D9C38C",
};

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9._-]*|\b\d+(?:\.\d+)?\b|\b[A-Z][A-Za-z0-9_]*\b|\b[a-z_][A-Za-z0-9_]*\b)/g;

function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "plain", text: line.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    let type: CodeToken["type"] = "plain";
    if (raw.startsWith("//") || raw.startsWith("/*")) {
      type = "comment";
    } else if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith("`")) {
      type = "string";
    } else if (raw.startsWith("<")) {
      type = "tag";
    } else if (/^\d/.test(raw)) {
      type = "number";
    } else if (KEYWORDS.has(raw)) {
      type = "keyword";
    } else if (/^[A-Z]/.test(raw)) {
      type = "type";
    }
    tokens.push({ type, text: raw });
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "plain", text: line.slice(lastIndex) });
  }
  return tokens;
}

export interface CodeViewerProps {
  code: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
}

/**
 * Lightweight zero-dependency syntax-highlighted code viewer calibrated for Linyi UI warm obsidian.
 */
export function CodeViewer({
  code,
  showLineNumbers = true,
  maxHeightClass = "max-h-[480px]",
}: CodeViewerProps) {
  const lines = React.useMemo(() => code.split("\n"), [code]);

  return (
    <pre
      className={`p-4 font-mono-num text-xs leading-relaxed overflow-x-auto overflow-y-auto ${maxHeightClass}`}
      style={{ color: "#E6E4DC" }}
    >
      <code>
        {lines.map((line, idx) => {
          const tokens = tokenizeLine(line);
          return (
            <div key={idx} className="flex min-w-max">
              {showLineNumbers && (
                <span
                  aria-hidden="true"
                  className="mr-4 inline-block w-7 select-none text-right opacity-35 flex-shrink-0"
                >
                  {idx + 1}
                </span>
              )}
              <span className="whitespace-pre">
                {tokens.length === 0
                  ? "\u00A0"
                  : tokens.map((tok, tIdx) => (
                      <span key={tIdx} style={{ color: TOKEN_COLORS[tok.type] }}>
                        {tok.text}
                      </span>
                    ))}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
