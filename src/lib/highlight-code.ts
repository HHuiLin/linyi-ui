export interface CodeToken {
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

/** 上色只写主题变量，浅色和深色各有一套，见主题预设里的 --code-* */
const TOKEN_COLORS: Record<CodeToken["type"], string> = {
  plain: "var(--code-fg)",
  keyword: "var(--code-keyword)",
  string: "var(--code-string)",
  comment: "var(--code-comment)",
  number: "var(--code-number)",
  tag: "var(--code-tag)",
  type: "var(--code-type)",
};

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9._-]*|\b\d+(?:\.\d+)?\b|\b[A-Z][A-Za-z0-9_]*\b|\b[a-z_][A-Za-z0-9_]*\b)/g;

export function tokenizeLine(line: string): CodeToken[] {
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
    if (raw.startsWith("//") || raw.startsWith("/*")) type = "comment";
    else if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith("`")) type = "string";
    else if (raw.startsWith("<")) type = "tag";
    else if (/^\d/.test(raw)) type = "number";
    else if (KEYWORDS.has(raw)) type = "keyword";
    else if (/^[A-Z]/.test(raw)) type = "type";
    tokens.push({ type, text: raw });
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "plain", text: line.slice(lastIndex) });
  }
  return tokens;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** 构建时上色。页面里直接放这段 HTML，浏览器不用再跑一遍上色。 */
export function highlightCodeHtml(code: string, showLineNumbers = true) {
  return code
    .split("\n")
    .map((line, idx) => {
      const tokens = tokenizeLine(line);
      const text =
        tokens.length === 0
          ? "\u00A0"
          : tokens
              .map((token) => `<span style="color:${TOKEN_COLORS[token.type]}">${escapeHtml(token.text)}</span>`)
              .join("");
      const number = showLineNumbers
        ? `<span aria-hidden="true" class="mr-4 inline-block w-7 select-none text-right opacity-35 flex-shrink-0">${idx + 1}</span>`
        : "";
      return `<div class="flex min-w-max">${number}<span class="whitespace-pre">${text}</span></div>`;
    })
    .join("");
}
