"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { highlightCodeHtml } from "@/lib/highlight-code";
import { copyTextToClipboard } from "@/lib/clipboard";
import { PRESS_SCALE_SMALL, swapIconRecipe } from "@/lib/motion";
import { useApp } from "@/components/app-provider";

export interface CodeViewerProps {
  code: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
}

const PRE_CLASS = "p-4 font-mono-num text-xs leading-relaxed overflow-x-auto";

/**
 * 源码上色。详情页优先用构建时写好的 HTML；这里留给还要随参数变的那一段。
 * 颜色全走 --code-* 主题变量，放在哪块底色上都跟主题深浅走。
 */
export function CodeViewer({
  code,
  showLineNumbers = true,
  maxHeightClass = "max-h-[480px]",
}: CodeViewerProps) {
  const html = React.useMemo(() => highlightCodeHtml(code, showLineNumbers), [code, showLineNumbers]);

  return (
    <pre
      className={`${PRE_CLASS} overflow-y-auto ${maxHeightClass}`}
      style={{ color: "var(--code-fg)" }}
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
      className={`${PRE_CLASS} overflow-y-auto ${maxHeightClass}`}
      style={{ color: "var(--code-fg)" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** text-xs 配 leading-relaxed 的行高，和上下内边距 */
const LINE_PX = 19.5;
const PAD_PX = 16;
/** 只多出这么一点时不折叠，免得展开后只多一两行 */
const FOLD_SLACK_PX = 2 * LINE_PX;
/** 遮罩只看透明度，借一个不透明的主题色，不写裸色值 */
const FADE_MASK = "linear-gradient(to bottom, var(--fg-primary) 40%, transparent 100%)";

/**
 * 折叠代码：默认露出几行、底部渐隐，正中一个「展开代码」胶囊。
 * 展开只改一次高度，展开后不在面板里再滚；收起时把面板顶部滚回视口。
 */
export function CollapsibleCode({
  html,
  collapsedLines = 7,
  label = "代码",
}: {
  html: string;
  collapsedLines?: number;
  /** 读屏念的名字，如「用法」「源码」 */
  label?: string;
}) {
  const reduced = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const preRef = React.useRef<HTMLPreElement>(null);
  const regionId = React.useId();
  const [expanded, setExpanded] = React.useState(false);
  const [fullHeight, setFullHeight] = React.useState(0);
  const collapsedPx = PAD_PX * 2 + collapsedLines * LINE_PX;

  // 换了内容就回到折叠
  React.useEffect(() => setExpanded(false), [html]);

  React.useLayoutEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const measure = () => setFullHeight(pre.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pre);
    return () => ro.disconnect();
  }, [html]);

  const foldable = fullHeight > collapsedPx + FOLD_SLACK_PX;
  const folded = foldable && !expanded;

  const toggle = () => {
    if (expanded) {
      const top = rootRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) rootRef.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
    setExpanded((v) => !v);
  };

  return (
    <div ref={rootRef} className="relative scroll-mt-24">
      <div
        id={regionId}
        role="region"
        aria-label={label}
        className="overflow-hidden transition-[max-height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{
          maxHeight: foldable ? (expanded ? fullHeight : collapsedPx) : undefined,
          maskImage: folded ? FADE_MASK : undefined,
          WebkitMaskImage: folded ? FADE_MASK : undefined,
        }}
      >
        <pre
          ref={preRef}
          className={PRE_CLASS}
          style={{ color: "var(--code-fg)" }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>

      {foldable && (
        <div className={folded ? "absolute inset-x-0 bottom-3 flex justify-center" : "flex justify-center pb-3"}>
          <motion.button
            type="button"
            aria-expanded={expanded}
            aria-controls={regionId}
            onClick={toggle}
            whileTap={reduced ? undefined : { scale: PRESS_SCALE_SMALL }}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors hover:bg-[var(--surface-hover)]"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--line-strong)",
              color: "var(--fg-primary)",
              boxShadow: "var(--shadow-panel)",
            }}
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{expanded ? "收起" : "展开代码"}</span>
          </motion.button>
        </div>
      )}
    </div>
  );
}

/** 圆形复制钮：复制后图标收成对勾，停一会儿再换回来，读屏念「已复制」。 */
export function CodeCopyButton({
  text,
  label = "复制代码",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const { showToast } = useApp();
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const onCopy = async () => {
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      showToast("当前浏览器限制自动复制，请长按文本手动复制");
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  const recipe = swapIconRecipe(reduced);

  return (
    <>
      <motion.button
        type="button"
        onClick={onCopy}
        disabled={!text}
        aria-label={label}
        whileTap={reduced ? undefined : { scale: PRESS_SCALE_SMALL }}
        className={`relative inline-flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full transition-colors hover:bg-[var(--surface-hover)] disabled:pointer-events-none disabled:opacity-50 ${className}`}
        style={{ border: "1px solid var(--line-subtle)", color: "var(--fg-secondary)" }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={copied ? "check" : "copy"} className="inline-flex" {...recipe}>
            {copied ? (
              <Check className="h-3.5 w-3.5" style={{ color: "var(--status-success)" }} aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "已复制" : ""}
      </span>
    </>
  );
}
