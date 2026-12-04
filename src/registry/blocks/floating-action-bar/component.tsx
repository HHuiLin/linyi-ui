"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Copy, Archive, Trash2, X, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  INSTANT_TRANSITION,
  SPRING_CONTINUITY,
  SPRING_SNAPPY,
  rollRecipe,
  swapTextRecipe,
} from "@/lib/motion";

export interface FloatingActionBarProps {
  selectedCount: number;
  onCopy?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  onClear?: () => void;
  /** 删除前在胶囊内展开二次确认条，确认后再触发 onDelete */
  confirmDelete?: boolean;
  compact?: boolean;
  className?: string;
}

export function FloatingActionBar({
  selectedCount,
  onCopy,
  onArchive,
  onDelete,
  onClear,
  confirmDelete = false,
  compact = false,
  className,
}: FloatingActionBarProps) {
  const reduce = !!useReducedMotion();
  const [confirming, setConfirming] = React.useState(false);
  const countRoll = rollRecipe(reduce);
  const stripSwap = swapTextRecipe(reduce);

  React.useEffect(() => {
    if (selectedCount === 0 && confirming) setConfirming(false);
  }, [selectedCount, confirming]);

  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          layout={!reduce}
          data-slot="floating-action-bar"
          data-state={confirming ? "confirming" : "ready"}
          role="toolbar"
          aria-label="批量操作栏"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
          animate={
            reduce
              ? { opacity: 1, transition: FADE_REDUCED_IN }
              : { opacity: 1, y: 0, scale: 1, transition: SPRING_CONTINUITY }
          }
          exit={
            reduce
              ? { opacity: 0, transition: FADE_REDUCED_OUT }
              : { opacity: 0, y: 10, scale: 0.96, transition: EASE_LEAVE }
          }
          transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
          className={cn(
            "lg-bar inline-flex items-center rounded-pill",
            compact ? "gap-1.5 px-3 py-1.5" : "gap-2 px-3.5 py-2",
            className
          )}
        >
          <div className="flex items-center gap-1.5 pl-1 pr-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="inline-flex items-baseline gap-0.5 font-mono-num text-xs font-medium text-fg">
              <span>已选</span>
              <span className="relative inline-flex overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={selectedCount} {...countRoll} className="inline-block tabular-nums">
                    {selectedCount}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>项</span>
            </span>
          </div>

          <span className="h-4 w-px bg-line-strong" aria-hidden="true" />

          <AnimatePresence mode="popLayout" initial={false}>
            {confirming ? (
              <motion.div key="confirm-strip" {...stripSwap} className="flex items-center gap-1.5">
                {!compact && <span className="text-[11px] text-danger font-medium">确认删除？</span>}
                <button
                  type="button"
                  onClick={() => {
                    setConfirming(false);
                    onDelete?.();
                  }}
                  className={cn(
                    "lg-btn lg-accent btn-beam text-xs active:scale-[0.97]",
                    compact ? "h-7 px-2" : "h-control-sm px-3"
                  )}
                  aria-label="确认删除选中项"
                >
                  <Check className="h-3.5 w-3.5" />
                  {!compact && <span>确认</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className={cn(
                    "ui-btn ui-btn-ghost text-xs active:scale-[0.97]",
                    compact ? "h-7 w-7 p-0" : "h-control-sm px-2.5"
                  )}
                  aria-label="取消删除"
                >
                  <X className="h-3.5 w-3.5" />
                  {!compact && <span>取消</span>}
                </button>
              </motion.div>
            ) : (
              <motion.div key="action-strip" {...stripSwap} className="flex items-center gap-1.5">
                {onCopy && (
                  <button
                    type="button"
                    onClick={onCopy}
                    className={cn(
                      "ui-btn ui-btn-ghost text-xs active:scale-[0.97]",
                      compact ? "h-7 w-7 p-0" : "h-control-sm px-3"
                    )}
                    aria-label="复制选中项"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {!compact && <span>复制</span>}
                  </button>
                )}

                {onArchive && (
                  <button
                    type="button"
                    onClick={onArchive}
                    className={cn(
                      "ui-btn ui-btn-ghost text-xs active:scale-[0.97]",
                      compact ? "h-7 w-7 p-0" : "h-control-sm px-3"
                    )}
                    aria-label="归档选中项"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {!compact && <span>归档</span>}
                  </button>
                )}

                {onDelete && (
                  <button
                    type="button"
                    onClick={() => (confirmDelete ? setConfirming(true) : onDelete())}
                    className={cn(
                      "lg-btn lg-accent btn-beam text-xs active:scale-[0.97]",
                      compact ? "h-7 w-7 p-0" : "h-control-sm px-3"
                    )}
                    aria-label="删除选中项"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {!compact && <span>删除</span>}
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {onClear && !confirming && (
            <button
              type="button"
              onClick={onClear}
              aria-label="取消选择"
              className="ml-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-well hover:text-fg active:scale-[0.95]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
