"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  type AnimationPlaybackControls,
} from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type CardZone = "deck" | "hand" | "pile";

export interface DealerCard {
  /** 唯一标识 */
  id: string;
  /** 所在的区：牌堆、手牌或弃牌堆 */
  zone: CardZone;
  /** 卡片名字，手牌按钮的读屏名称 */
  label: string;
}

export interface CardDealerChange {
  /** 从牌堆发到手牌的张数 */
  dealt: number;
  /** 从手牌出到弃牌堆的张数 */
  played: number;
  /** 收回牌堆的张数 */
  returned: number;
  /** 现在的手牌张数 */
  hand: number;
}

export interface CardDealerProps<T extends DealerCard> {
  /** 桌上所有卡片；同一个区里的先后就是叠放和扇形的顺序 */
  cards: T[];
  /** 画卡片正面 */
  renderFace: (card: T) => React.ReactNode;
  /** 画卡片背面，牌堆里朝上的一面。默认是本库的格纹牌背 */
  renderBack?: (card: T) => React.ReactNode;
  /** 传入后手牌每张是按钮，按下时调用 */
  onCardSelect?: (id: string) => void;
  /** 卡片宽度，单位像素。默认 84 */
  cardWidth?: number;
  /** 卡片高度，单位像素。默认 120 */
  cardHeight?: number;
  /** 手牌相邻两张最多隔多远，单位像素。默认 46；窄桌会自动收紧 */
  spread?: number;
  /** 手牌相邻两张的角度差，单位度。默认 5 */
  angle?: number;
  /** 发牌、出牌后的播报；返回空字符串就不播报 */
  announce?: (change: CardDealerChange) => string;
  /** 牌桌的读屏名称。默认「牌桌」 */
  "aria-label"?: string;
  /** 合并到牌桌 */
  className?: string;
}

const EDGE = 16;
const STAGGER = 0.045;
const STAGGER_WINDOW = 0.6;
const LIFT = 18;
const PUSH = 14;
const MAX_FAN = 40;
const FAN_DROP = 2.2;
const MAX_DROP = 26;
const FLIGHT = { type: "spring" as const, visualDuration: 0.55, bounce: 0.18 };
const HOP = { type: "spring" as const, visualDuration: 0.4, bounce: 0.2 };

function defaultAnnounce({ dealt, played, returned, hand }: CardDealerChange) {
  const parts: string[] = [];
  if (dealt) parts.push(`已发 ${dealt} 张`);
  if (played) parts.push(`已出 ${played} 张`);
  if (returned) parts.push(`已收回 ${returned} 张`);
  if (!parts.length) return "";
  return `${parts.join("，")}，手牌 ${hand} 张`;
}

/** 按标识算一个稳定的小角度，弃牌堆看起来随手扔的 */
function tiltOf(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return ((Math.abs(hash) % 21) - 10) * 0.9;
}

interface Placement {
  x: number;
  y: number;
  rotate: number;
  z: number;
  faceUp: boolean;
}

function DefaultBack() {
  return (
    <div className="relative size-full overflow-hidden rounded-[10px] border border-line-strong bg-inverse text-fg-inverse">
      <div
        className="absolute inset-1.5 rounded-[7px] border border-current opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 7px), repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 7px)",
        }}
      />
      <div className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-seal shadow-[0_0_0_3px_var(--color-inverse)]" />
    </div>
  );
}

interface FlyingCardProps {
  placement: Placement;
  delay: number;
  hop: boolean;
  instant: boolean;
  reduce: boolean;
  offset: { x: number; y: number };
  width: number;
  height: number;
  front: React.ReactNode;
  back: React.ReactNode;
  hidden: boolean;
  children?: (face: React.ReactNode) => React.ReactNode;
}

/** 一张卡：位置、角度和翻面都是运动值，换位置时沿上鼓的弧线飞过去 */
function FlyingCard({ placement, delay, hop, instant, reduce, offset, width, height, front, back, hidden, children }: FlyingCardProps) {
  const x = useMotionValue(placement.x);
  const y = useMotionValue(placement.y);
  const rotate = useMotionValue(placement.rotate);
  const flip = useMotionValue(placement.faceUp ? 0 : 180);
  const zIndex = useMotionValue(placement.z);
  const flight = React.useRef<AnimationPlaybackControls[]>([]);

  React.useLayoutEffect(() => {
    const from = { x: x.get(), y: y.get(), rotate: rotate.get() };
    const to = placement;
    const facing = to.faceUp ? 0 : 180;
    const moved = Math.abs(from.x - to.x) > 0.5 || Math.abs(from.y - to.y) > 0.5 || Math.abs(from.rotate - to.rotate) > 0.5;
    const turning = Math.abs(flip.get() - facing) > 0.5;
    flight.current.forEach((control) => control.stop());
    flight.current = [];
    if (instant || reduce) {
      x.set(to.x);
      y.set(to.y);
      rotate.set(to.rotate);
      flip.set(facing);
      zIndex.set(to.z);
      return;
    }
    const spring = hop ? HOP : FLIGHT;
    // 翻面按当前角度和目标比较；飞到一半效果重跑时也能接着翻完
    if (turning) flight.current.push(animate(flip, facing, { ...spring, delay }));
    if (!moved) {
      zIndex.set(to.z);
      return;
    }
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const rise = hop ? 26 + distance * 0.15 : 30 + distance * 0.35;
    const control = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - rise };
    zIndex.set(500 + to.z);
    flight.current.push(
      animate(0, 1, {
        ...spring,
        delay,
        onUpdate: (t) => {
          const u = 1 - t;
          x.set(u * u * from.x + 2 * u * t * control.x + t * t * to.x);
          y.set(u * u * from.y + 2 * u * t * control.y + t * t * to.y);
          rotate.set(from.rotate + (to.rotate - from.rotate) * t);
        },
        onComplete: () => zIndex.set(to.z),
      })
    );
  }, [delay, flip, hop, instant, placement, reduce, rotate, x, y, zIndex]);

  React.useEffect(() => () => flight.current.forEach((control) => control.stop()), []);

  const face = (
    <motion.div style={{ rotateY: flip, transformStyle: "preserve-3d" }} className="relative size-full">
      <div className="absolute inset-0 [backface-visibility:hidden]">{front}</div>
      <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">{back}</div>
    </motion.div>
  );

  return (
    <motion.div
      aria-hidden={hidden || undefined}
      style={{ x, y, rotate, zIndex, width, height, transformPerspective: 900 }}
      className="absolute left-0 top-0"
    >
      <motion.div
        className="size-full"
        initial={false}
        animate={{ x: offset.x, y: offset.y }}
        transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
      >
        {children ? children(face) : face}
      </motion.div>
    </motion.div>
  );
}

/**
 * 发牌桌：牌堆、扇形手牌和弃牌堆。改卡片的区就是发牌，卡片沿弧线飞过去并翻面，几张一起动时依次起飞。
 */
export function CardDealer<T extends DealerCard>({
  cards,
  renderFace,
  renderBack,
  onCardSelect,
  cardWidth = 84,
  cardHeight = 120,
  spread = 46,
  angle = 5,
  announce = defaultAnnounce,
  "aria-label": ariaLabel = "牌桌",
  className,
}: CardDealerProps<T>) {
  const reduce = useReducedMotionConfig() ?? false;
  const tableRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [resized, setResized] = React.useState(false);
  const height = cardHeight * 2 + EDGE * 3 + 12;

  React.useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    setWidth(table.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setResized(true);
      setWidth(table.clientWidth);
    });
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  // 尺寸变化引起的重排直接到位，下一次换区再飞
  React.useEffect(() => {
    if (resized) setResized(false);
  }, [resized]);

  const zones = React.useMemo(() => {
    const result: Record<CardZone, T[]> = { deck: [], hand: [], pile: [] };
    for (const card of cards) result[card.zone].push(card);
    return result;
  }, [cards]);

  const [hovered, setHovered] = React.useState<string | null>(null);
  const tableWidth = width || cardWidth * 4 + EDGE * 2;

  const placements = React.useMemo(() => {
    const map = new Map<string, Placement>();
    zones.deck.forEach((card, index) => {
      map.set(card.id, { x: EDGE - index * 0.4, y: EDGE - index * 0.6, rotate: 0, z: index, faceUp: false });
    });
    zones.pile.forEach((card, index) => {
      map.set(card.id, { x: tableWidth - EDGE - cardWidth, y: EDGE, rotate: tiltOf(card.id), z: 100 + index, faceUp: true });
    });
    const count = zones.hand.length;
    const room = tableWidth - EDGE * 2 - cardWidth;
    const step = count > 1 ? Math.min(spread, room / (count - 1)) : 0;
    const turn = count > 1 ? Math.min(angle * (step / spread), MAX_FAN / (count - 1)) : 0;
    const baseY = height - cardHeight - EDGE;
    zones.hand.forEach((card, index) => {
      const o = index - (count - 1) / 2;
      map.set(card.id, {
        x: tableWidth / 2 - cardWidth / 2 + o * step,
        y: baseY + Math.min(MAX_DROP, o * o * FAN_DROP),
        rotate: o * turn,
        z: 200 + index,
        faceUp: true,
      });
    });
    return map;
  }, [angle, cardHeight, cardWidth, height, spread, tableWidth, zones]);

  // 这一次换区的卡依次起飞；手牌内部换顺序算小跳
  const previous = React.useRef<{ zone: Map<string, CardZone>; handIndex: Map<string, number> } | null>(null);
  const { delays, hops, change } = React.useMemo(() => {
    const prev = previous.current;
    const delayMap = new Map<string, number>();
    const hopSet = new Set<string>();
    const summary: CardDealerChange = { dealt: 0, played: 0, returned: 0, hand: zones.hand.length };
    if (prev) {
      const movers: string[] = [];
      for (const card of cards) {
        const before = prev.zone.get(card.id);
        if (before !== undefined && before !== card.zone) {
          movers.push(card.id);
          if (before === "deck" && card.zone === "hand") summary.dealt += 1;
          else if (card.zone === "pile") summary.played += 1;
          else if (card.zone === "deck") summary.returned += 1;
        } else if (card.zone === "hand" && prev.handIndex.has(card.id) && prev.handIndex.get(card.id) !== zones.hand.indexOf(card)) {
          hopSet.add(card.id);
        }
      }
      const gap = movers.length > 1 ? Math.min(STAGGER, STAGGER_WINDOW / (movers.length - 1)) : 0;
      movers.forEach((id, index) => delayMap.set(id, index * gap));
    }
    return { delays: delayMap, hops: hopSet, change: prev ? summary : null };
  }, [cards, zones]);

  React.useEffect(() => {
    previous.current = {
      zone: new Map(cards.map((card) => [card.id, card.zone])),
      handIndex: new Map(zones.hand.map((card, index) => [card.id, index])),
    };
  }, [cards, zones]);

  const [message, setMessage] = React.useState("");
  React.useEffect(() => {
    if (!change) return;
    const text = announce(change);
    if (text) setMessage(text);
  }, [announce, change]);

  const handButtons = React.useRef(new Map<string, HTMLButtonElement>());
  const hoverIndex = hovered ? zones.hand.findIndex((card) => card.id === hovered) : -1;

  const offsetFor = (card: T): { x: number; y: number } => {
    if (reduce || card.zone !== "hand" || hoverIndex < 0) return { x: 0, y: 0 };
    const index = zones.hand.indexOf(card);
    const distance = index - hoverIndex;
    if (distance === 0) return { x: 0, y: -LIFT };
    if (Math.abs(distance) === 1) return { x: Math.sign(distance) * PUSH, y: 0 };
    if (Math.abs(distance) === 2) return { x: Math.sign(distance) * PUSH * 0.4, y: 0 };
    return { x: 0, y: 0 };
  };

  const ordered = [...zones.deck, ...zones.hand, ...zones.pile];

  return (
    <div
      ref={tableRef}
      role="region"
      aria-label={ariaLabel}
      className={cn("relative w-full overflow-hidden rounded-panel border border-line bg-well", className)}
      style={{ height }}
    >
      {ordered.map((card) => {
        const placement = placements.get(card.id);
        if (!placement) return null;
        const inHand = card.zone === "hand";
        const front = renderFace(card);
        const back = renderBack ? renderBack(card) : <DefaultBack />;
        return (
          <FlyingCard
            key={card.id}
            placement={placement}
            delay={delays.get(card.id) ?? 0}
            hop={hops.has(card.id)}
            instant={resized || width === 0}
            reduce={reduce}
            offset={offsetFor(card)}
            width={cardWidth}
            height={cardHeight}
            front={front}
            back={back}
            hidden={!inHand}
          >
            {inHand
              ? (face) =>
                  onCardSelect ? (
                    <button
                      ref={(node) => {
                        if (node) handButtons.current.set(card.id, node);
                        else handButtons.current.delete(card.id);
                      }}
                      type="button"
                      aria-label={card.label}
                      onClick={() => onCardSelect(card.id)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setHovered(card.id);
                      }}
                      onPointerLeave={() => setHovered((current) => (current === card.id ? null : current))}
                      onFocus={() => setHovered(card.id)}
                      onBlur={() => setHovered((current) => (current === card.id ? null : current))}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                        event.preventDefault();
                        const index = zones.hand.indexOf(card);
                        const next = zones.hand[index + (event.key === "ArrowLeft" ? -1 : 1)];
                        if (next) handButtons.current.get(next.id)?.focus();
                      }}
                      className="block size-full rounded-[10px] text-left outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-well"
                    >
                      {face}
                    </button>
                  ) : (
                    <div
                      className="size-full"
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setHovered(card.id);
                      }}
                      onPointerLeave={() => setHovered((current) => (current === card.id ? null : current))}
                    >
                      {face}
                    </div>
                  )
              : undefined}
          </FlyingCard>
        );
      })}
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  );
}
