"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, FileCode2, FoldVertical, UnfoldVertical, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_SMOOTH } from "@/lib/motion";

export type FileDiffLineType = "context" | "add" | "remove";

export interface FileDiffLine {
  type: FileDiffLineType;
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface FileDiffProps {
  filePath: string;
  lines: FileDiffLine[];
  hunkHeader?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  collapsible?: boolean;
  foldContext?: boolean;
  defaultFoldContext?: boolean;
  onFoldContextChange?: (folded: boolean) => void;
  onAccept?: () => void;
  onReject?: () => void;
  compact?: boolean;
  className?: string;
}

export function FileDiff({
  filePath,
  lines,
  hunkHeader,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  collapsible = true,
  foldContext: controlledFoldContext,
  defaultFoldContext = false,
  onFoldContextChange,
  onAccept,
  onReject,
  compact = false,
  className,
}: FileDiffProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [internalFoldContext, setInternalFoldContext] = React.useState(defaultFoldContext);
  const reduce = useReducedMotion() ?? false;

  const open = controlledOpen ?? internalOpen;
  const foldContext = controlledFoldContext ?? internalFoldContext;

  const toggleOpen = () => {
    const next = !open;
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const toggleFoldContext = () => {
    const next = !foldContext;
    if (controlledFoldContext === undefined) setInternalFoldContext(next);
    onFoldContextChange?.(next);
  };

  const additions = lines.filter((l) => l.type === "add").length;
  const deletions = lines.filter((l) => l.type === "remove").length;
  const contextCount = lines.filter((l) => l.type === "context").length;

  const visibleLines = React.useMemo(() => {
    if (!foldContext) return lines;
    return lines.filter((l) => l.type !== "context");
  }, [lines, foldContext]);

  return (
    <div
      className={cn(
        "w-full rounded-[14px] overflow-hidden bg-surface border border-line-strong shadow-panel",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3 min-h-[38px] bg-surface-2 border-b border-line">
        {collapsible ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={toggleOpen}
            className="flex items-center gap-1.5 min-w-0 font-mono-num text-[11px] text-fg hover:text-accent cursor-pointer transition-colors"
          >
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-fg-muted flex-shrink-0 transition-transform duration-200",
                !open && "-rotate-90"
              )}
              aria-hidden="true"
            />
            <FileCode2 className="w-3.5 h-3.5 text-fg-secondary flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{filePath}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0 font-mono-num text-[11px] text-fg">
            <FileCode2 className="w-3.5 h-3.5 text-fg-secondary flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{filePath}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {!compact && contextCount > 0 && open && (
            <button
              type="button"
              onClick={toggleFoldContext}
              className="inline-flex items-center gap-1 px-2 h-6 rounded-pill bg-well hover:bg-well/80 border border-line text-[10px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
              aria-label={foldContext ? "展开上下文行" : "折叠上下文行"}
            >
              {foldContext ? (
                <UnfoldVertical className="w-3 h-3" aria-hidden="true" />
              ) : (
                <FoldVertical className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{foldContext ? "展开上下文" : "仅看变更"}</span>
            </button>
          )}
          <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded-badge bg-success-soft text-success border border-success-border">
            +{additions}
          </span>
          <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded-badge bg-danger-soft text-danger border border-danger-border">
            -{deletions}
          </span>
        </div>
      </div>

      {/* Collapsible diff body */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={
              reduce
                ? { opacity: 1, transition: FADE_REDUCED_IN }
                : { height: "auto", opacity: 1, transition: SPRING_SMOOTH }
            }
            exit={
              reduce
                ? { opacity: 0, transition: FADE_REDUCED_OUT }
                : { height: 0, opacity: 0, transition: EASE_LEAVE }
            }
            className="overflow-hidden"
          >
            {hunkHeader && !compact && (
              <div className="px-3 py-1 bg-well/70 border-b border-line font-mono-num text-[10px] text-fg-muted">
                {hunkHeader}
              </div>
            )}

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full border-collapse font-mono-num text-[11px] leading-[1.6]">
                <tbody>
                  {visibleLines.map((line, idx) => {
                    const isAdd = line.type === "add";
                    const isRemove = line.type === "remove";
                    const marker = isAdd ? "+" : isRemove ? "-" : " ";

                    return (
                      <tr
                        key={`${idx}-${line.oldLine ?? "x"}-${line.newLine ?? "x"}`}
                        className={cn(isAdd && "bg-success-soft", isRemove && "bg-danger-soft")}
                      >
                        <td
                          className={cn(
                            "select-none text-right align-top border-r border-line text-[10px] text-fg-muted",
                            compact ? "w-6 px-1.5" : "w-9 px-2"
                          )}
                        >
                          {line.oldLine ?? ""}
                        </td>
                        <td
                          className={cn(
                            "select-none text-right align-top border-r border-line text-[10px] text-fg-muted",
                            compact ? "w-6 px-1.5" : "w-9 px-2"
                          )}
                        >
                          {line.newLine ?? ""}
                        </td>
                        <td
                          className={cn(
                            "select-none w-5 text-center align-top font-semibold",
                            isAdd ? "text-success" : isRemove ? "text-danger" : "text-fg-muted"
                          )}
                        >
                          {marker}
                        </td>
                        <td
                          className={cn(
                            "pr-3 py-0.5 whitespace-pre",
                            isAdd ? "text-fg" : "text-fg-secondary"
                          )}
                        >
                          {line.content}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {!compact && (onAccept || onReject) && (
              <div className="flex items-center justify-end gap-2 px-3 py-2 border-t border-line bg-surface-2">
                {onReject && (
                  <button
                    type="button"
                    onClick={onReject}
                    className="ui-btn ui-btn-default h-7 px-3 text-[11px]"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                    <span>舍弃变更</span>
                  </button>
                )}
                {onAccept && (
                  <button
                    type="button"
                    onClick={onAccept}
                    className="ui-btn ui-btn-accent h-7 px-3 text-[11px]"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>应用变更</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
