"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface KanbanColumn<T> {
  id: string;
  title: string;
  cards: T[];
}

export interface KanbanMove {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

export interface KanbanBoardProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 受控列数据 */
  columns?: KanbanColumn<T>[];
  defaultColumns?: KanbanColumn<T>[];
  /** 每次移动后回调，受控时据此更新 columns */
  onMove?: (move: KanbanMove, next: KanbanColumn<T>[]) => void;
  getCardId: (card: T) => string;
  /** 卡片的读屏名称 */
  getCardLabel: (card: T) => string;
  renderCard: (card: T, state: { columnId: string; dragging: boolean }) => React.ReactNode;
  /** 列的最小宽度，默认 220px */
  columnWidth?: number;
}

/** 按移动描述生成新的列数组，不改原数组 */
export function applyKanbanMove<T>(columns: KanbanColumn<T>[], move: KanbanMove, getCardId: (card: T) => string) {
  const from = columns.find((c) => c.id === move.fromColumnId);
  const card = from?.cards.find((c) => getCardId(c) === move.cardId);
  if (!from || !card) return columns;
  return columns.map((col) => {
    let cards = col.cards;
    if (col.id === move.fromColumnId) cards = cards.filter((c) => getCardId(c) !== move.cardId);
    if (col.id === move.toColumnId) {
      cards = [...cards];
      cards.splice(Math.min(move.toIndex, cards.length), 0, card);
    }
    return cards === col.cards ? col : { ...col, cards };
  });
}

/**
 * 拖拽任务看板：鼠标可拖动卡片跨列，键盘与触屏用卡片上的左右按钮或 Alt+方向键移动。
 * 每次移动都通过 aria-live 播报结果。
 */
export function KanbanBoard<T>({
  columns: columnsProp,
  defaultColumns = [],
  onMove,
  getCardId,
  getCardLabel,
  renderCard,
  columnWidth = 220,
  className,
  ...props
}: KanbanBoardProps<T>) {
  const [inner, setInner] = React.useState(defaultColumns);
  const columns = columnsProp ?? inner;
  const [dragging, setDragging] = React.useState<{ cardId: string; fromColumnId: string } | null>(null);
  const [over, setOver] = React.useState<{ columnId: string; index: number } | null>(null);
  const [message, setMessage] = React.useState("");
  const cardRefs = React.useRef(new Map<string, HTMLDivElement>());
  const pendingFocus = React.useRef<string | null>(null);
  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (!pendingFocus.current) return;
    cardRefs.current.get(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  const move = (m: KanbanMove, keepFocus = false) => {
    const next = applyKanbanMove(columns, m, getCardId);
    if (next === columns) return;
    if (columnsProp === undefined) setInner(next);
    onMove?.(m, next);
    const col = next.find((c) => c.id === m.toColumnId);
    const card = col?.cards.find((c) => getCardId(c) === m.cardId);
    if (card && col) setMessage(`「${getCardLabel(card)}」已移到「${col.title}」第 ${m.toIndex + 1} 位`);
    if (keepFocus) pendingFocus.current = m.cardId;
  };

  const dropIndex = (event: React.DragEvent<HTMLElement>, columnId: string) => {
    const col = columns.find((c) => c.id === columnId);
    if (!col) return 0;
    let index = col.cards.length;
    for (let i = 0; i < col.cards.length; i += 1) {
      const el = cardRefs.current.get(getCardId(col.cards[i]));
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }
    return index;
  };

  return (
    <div
      role="group"
      className={cn("flex w-full gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]", className)}
      {...props}
    >
      {columns.map((col, colIndex) => (
        <section
          key={col.id}
          aria-label={col.title}
          className={cn(
            "flex shrink-0 flex-col gap-2 rounded-well border border-line bg-well p-2 transition-colors",
            over?.columnId === col.id && "border-accent-border bg-accent-soft/40"
          )}
          style={{ width: columnWidth }}
          onDragOver={(event) => {
            if (!dragging) return;
            event.preventDefault();
            const index = dropIndex(event, col.id);
            if (over?.columnId !== col.id || over.index !== index) setOver({ columnId: col.id, index });
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(null);
          }}
          onDrop={(event) => {
            event.preventDefault();
            if (!dragging) return;
            let index = dropIndex(event, col.id);
            if (dragging.fromColumnId === col.id) {
              const from = col.cards.findIndex((c) => getCardId(c) === dragging.cardId);
              if (from < index) index -= 1;
            }
            move({ cardId: dragging.cardId, fromColumnId: dragging.fromColumnId, toColumnId: col.id, toIndex: index });
            setDragging(null);
            setOver(null);
          }}
        >
          <header className="flex items-center justify-between px-1 pt-0.5">
            <h3 className="text-xs font-medium text-fg">{col.title}</h3>
            <span className="rounded-pill bg-surface px-1.5 font-mono-num text-[10px] text-fg-muted">{col.cards.length}</span>
          </header>
          <div role="list" aria-label={`${col.title}的卡片`} className="flex min-h-16 flex-col gap-2">
            {col.cards.map((card, cardIndex) => {
              const id = getCardId(card);
              const isDragging = dragging?.cardId === id;
              const prev = columns[colIndex - 1];
              const next = columns[colIndex + 1];
              return (
                <motion.div
                  key={id}
                  layout={reduceMotion ? false : "position"}
                  transition={SPRING_SNAPPY}
                  ref={(el: HTMLDivElement | null) => {
                    if (el) cardRefs.current.set(id, el);
                    else cardRefs.current.delete(id);
                  }}
                  role="listitem"
                  tabIndex={0}
                  aria-label={`${getCardLabel(card)}，${col.title}第 ${cardIndex + 1} 项，Alt 加方向键移动`}
                  draggable
                  onDragStartCapture={(event: React.DragEvent<HTMLDivElement>) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", id);
                    setDragging({ cardId: id, fromColumnId: col.id });
                  }}
                  onDragEndCapture={() => {
                    setDragging(null);
                    setOver(null);
                  }}
                  onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                    if (!event.altKey || event.target !== event.currentTarget) return;
                    let m: KanbanMove | null = null;
                    if (event.key === "ArrowLeft" && prev) m = { cardId: id, fromColumnId: col.id, toColumnId: prev.id, toIndex: prev.cards.length };
                    if (event.key === "ArrowRight" && next) m = { cardId: id, fromColumnId: col.id, toColumnId: next.id, toIndex: next.cards.length };
                    if (event.key === "ArrowUp" && cardIndex > 0) m = { cardId: id, fromColumnId: col.id, toColumnId: col.id, toIndex: cardIndex - 1 };
                    if (event.key === "ArrowDown" && cardIndex < col.cards.length - 1) m = { cardId: id, fromColumnId: col.id, toColumnId: col.id, toIndex: cardIndex + 1 };
                    if (!m) return;
                    event.preventDefault();
                    move(m, true);
                  }}
                  className={cn(
                    "group/card relative cursor-grab rounded-[10px] border border-line bg-surface outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-accent",
                    isDragging && "opacity-40",
                    over?.columnId === col.id && over.index === cardIndex && "shadow-[0_-2px_0_0_var(--accent)]"
                  )}
                >
                  {renderCard(card, { columnId: col.id, dragging: isDragging })}
                  <div className="flex justify-end gap-1 px-2 pb-2 opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 [@media(hover:hover)]:group-focus-within/card:opacity-100">
                    {prev && (
                      <button
                        type="button"
                        aria-label={`移到${prev.title}`}
                        onClick={() => move({ cardId: id, fromColumnId: col.id, toColumnId: prev.id, toIndex: prev.cards.length })}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-fg-muted outline-none hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ChevronLeft className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {next && (
                      <button
                        type="button"
                        aria-label={`移到${next.title}`}
                        onClick={() => move({ cardId: id, fromColumnId: col.id, toColumnId: next.id, toIndex: next.cards.length })}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-fg-muted outline-none hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {over?.columnId === col.id && over.index === col.cards.length && (
              <div role="presentation" className="h-0.5 rounded-pill bg-accent" />
            )}
          </div>
        </section>
      ))}
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
