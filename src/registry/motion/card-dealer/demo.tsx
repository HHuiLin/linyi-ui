"use client";

import * as React from "react";
import { CardDealer, type DealerCard } from "./component";

interface TaskCard extends DealerCard {
  tag: string;
}

const TASKS: Omit<TaskCard, "zone">[] = [
  { id: "t1", label: "回复评审意见", tag: "沟通" },
  { id: "t2", label: "补齐读屏文案", tag: "无障碍" },
  { id: "t3", label: "整理令牌命名", tag: "规范" },
  { id: "t4", label: "跑一遍构建", tag: "工程" },
  { id: "t5", label: "写阶段日志", tag: "记录" },
  { id: "t6", label: "对照参照演示", tag: "动效" },
  { id: "t7", label: "更新组件总数", tag: "收口" },
];

function fresh(): TaskCard[] {
  return TASKS.map((task) => ({ ...task, zone: "deck" as const }));
}

function moveToEnd(cards: TaskCard[], ids: string[], zone: TaskCard["zone"]) {
  const picked = new Set(ids);
  const stay = cards.filter((card) => !picked.has(card.id));
  const moved = cards.filter((card) => picked.has(card.id)).map((card) => ({ ...card, zone }));
  return [...stay, ...moved];
}

function Face({ card }: { card: TaskCard }) {
  return (
    <div className="flex size-full flex-col justify-between rounded-[10px] border border-line-strong bg-surface p-2.5 shadow-panel">
      <span className="self-start rounded-badge bg-accent-soft px-1.5 py-0.5 text-[10px] text-accent">{card.tag}</span>
      <span className="font-serif text-[13px] leading-snug text-fg">{card.label}</span>
    </div>
  );
}

export interface CardDealerDemoProps {
  spread?: number;
  compact?: boolean;
}

export function CardDealerDemo({ spread = 46, compact = false }: CardDealerDemoProps) {
  const [cards, setCards] = React.useState<TaskCard[]>(() => {
    const start = fresh();
    return moveToEnd(start, ["t1", "t2", "t3"], "hand");
  });
  const deck = cards.filter((card) => card.zone === "deck");
  const deal = (count: number) => setCards((list) => moveToEnd(list, list.filter((card) => card.zone === "deck").slice(-count).reverse().map((card) => card.id), "hand"));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <CardDealer
        cards={cards}
        spread={spread}
        cardWidth={compact ? 72 : 84}
        cardHeight={compact ? 102 : 120}
        aria-label="今日任务"
        renderFace={(card) => <Face card={card} />}
        onCardSelect={(id) => setCards((list) => moveToEnd(list, [id], "pile"))}
      />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" disabled={!deck.length} onClick={() => deal(1)} className="ui-btn ui-btn-default h-control-sm rounded-pill px-3 text-xs disabled:opacity-45">
          发一张
        </button>
        <button type="button" disabled={deck.length < 3} onClick={() => deal(3)} className="ui-btn ui-btn-default h-control-sm rounded-pill px-3 text-xs disabled:opacity-45">
          发三张
        </button>
        <button type="button" onClick={() => setCards(fresh())} className="ui-btn ui-btn-ghost h-control-sm rounded-pill px-3 text-xs">
          全部收回
        </button>
      </div>
    </div>
  );
}
