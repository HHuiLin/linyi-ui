"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Shield, Trophy } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  FADE_REDUCED_IN,
  PRESS_SCALE_SMALL,
  SPRING_SMOOTH,
  panelRecipe,
} from "@/lib/motion";
import { useDragGate, useTapGuard } from "@/lib/touch";

export interface FixtureTeam {
  id: string;
  /** 队名 */
  name: string;
  /** 队徽上的缩写；不传时取队名第一个字 */
  short?: string;
  /** 队徽颜色，取 `--chart-1` 到 `--chart-8` 的序号 */
  tone?: number;
}

export interface FixtureSide {
  /** 为 null 时显示「待定」 */
  team: FixtureTeam | null;
  /** 比分；未赛时为 null */
  score: number | null;
  /** 点球大战比分，两边都给才显示 */
  penalties?: number | null;
}

export interface FixtureMatch {
  id: string;
  home: FixtureSide;
  away: FixtureSide;
  /** 晋级的一方；未定时不传 */
  winner?: "home" | "away";
  /** 未赛时显示的开赛时间 */
  time?: string;
}

export interface FixtureRound {
  /** 轮次名，例如「半决赛」 */
  name: string;
  /** 本轮比赛，数量是前一轮的一半；第 k 场来自前一轮第 2k 和 2k+1 场 */
  matches: FixtureMatch[];
}

export interface FixturesBoardProps {
  /** 全部轮次，场次最多的在前 */
  rounds: FixtureRound[];
  /** 打开时最左一列是第几轮 */
  initialRound?: number;
  /** 同时显示几列；不传时按宽度自动：宽屏三列，窄屏一列 */
  columns?: number;
  /** 季军赛，放在对阵图下方 */
  thirdPlace?: FixtureMatch;
  /** 标题 */
  title?: string;
  className?: string;
}

const CARD_H = 68;
const SLOT = 84;
const COL_GAP = 40;

function sideText(side: FixtureSide) {
  return side.team?.name ?? "待定";
}

function matchLabel(round: string, m: FixtureMatch) {
  const home = sideText(m.home);
  const away = sideText(m.away);
  if (m.home.score == null || m.away.score == null) return `${round}：${home} 对 ${away}${m.time ? `，${m.time} 开赛` : "，未赛"}`;
  const pens = m.home.penalties != null && m.away.penalties != null ? `，点球 ${m.home.penalties} 比 ${m.away.penalties}` : "";
  const win = m.winner ? `，${sideText(m[m.winner])}晋级` : "";
  return `${round}：${home} ${m.home.score} 比 ${m.away.score} ${away}${pens}${win}`;
}

function Badge({ team }: { team: FixtureTeam | null }) {
  if (!team) {
    return (
      <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-well text-fg-muted">
        <Shield className="size-3.5" />
      </span>
    );
  }
  const tone = ((team.tone ?? 1) - 1) % 8 + 1;
  return (
    <span
      aria-hidden
      className="flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-fg-inverse"
      style={{ background: `var(--chart-${tone})` }}
    >
      {team.short ?? team.name.slice(0, 1)}
    </span>
  );
}

function Row({ side, won, decided, highlight }: { side: FixtureSide; won: boolean; decided: boolean; highlight: string | null }) {
  const dim = highlight != null && side.team?.id !== highlight;
  return (
    <div
      className={cn(
        "flex h-1/2 items-center gap-2 px-2.5 transition-opacity duration-200",
        dim && "opacity-35",
        decided && !won && "text-fg-muted"
      )}
    >
      <Badge team={side.team} />
      <span className={cn("min-w-0 flex-1 truncate text-sm", won ? "font-semibold text-fg" : side.team ? "text-fg-secondary" : "text-fg-muted")}>
        {sideText(side)}
      </span>
      {won && <Check className="size-3.5 shrink-0 text-success" aria-hidden />}
      {side.score != null && (
        <span className={cn("font-mono text-sm tabular-nums", won ? "font-semibold text-fg" : "text-fg-muted")}>
          {side.score}
          {side.penalties != null && <span className="ml-0.5 text-[11px] text-fg-muted">({side.penalties})</span>}
        </span>
      )}
    </div>
  );
}

function MatchCard({
  match,
  roundName,
  highlight,
  onHighlight,
  y,
  reduce = false,
  className,
}: {
  match: FixtureMatch;
  roundName: string;
  highlight: string | null;
  onHighlight: (id: string | null) => void;
  /** 在列里的纵向位置；不传时按文档流排 */
  y?: number;
  reduce?: boolean;
  className?: string;
}) {
  const decided = match.winner != null;
  const played = match.home.score != null && match.away.score != null;
  const focusTeam = match.winner ? match[match.winner].team?.id ?? null : match.home.team?.id ?? null;
  const involved = highlight != null && (match.home.team?.id === highlight || match.away.team?.id === highlight);

  return (
    <motion.li
      tabIndex={0}
      aria-label={matchLabel(roundName, match)}
      onFocus={() => onHighlight(focusTeam)}
      onBlur={() => onHighlight(null)}
      initial={false}
      animate={y === undefined ? undefined : { y }}
      transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
      style={{ height: CARD_H }}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border bg-surface outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-accent/35",
        y !== undefined && "absolute left-0 top-0 w-full",
        involved ? "border-accent-border" : "border-line",
        className
      )}
    >
      <div
        className="flex h-full flex-col divide-y divide-line"
        onPointerOver={(e) => {
          const row = (e.target as HTMLElement).closest<HTMLElement>("[data-team]");
          onHighlight(row?.dataset.team || null);
        }}
        onPointerLeave={() => onHighlight(null)}
      >
        <div data-team={match.home.team?.id ?? ""} className="h-1/2">
          <Row side={match.home} won={match.winner === "home"} decided={decided} highlight={highlight} />
        </div>
        <div data-team={match.away.team?.id ?? ""} className="h-1/2">
          <Row side={match.away} won={match.winner === "away"} decided={decided} highlight={highlight} />
        </div>
      </div>
      {!played && match.time && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-fg-muted">
          {match.time}
        </span>
      )}
    </motion.li>
  );
}

/**
 * 淘汰赛对阵：按轮翻页，后面的轮次在两场来源比赛中间对齐，连线跟着卡片走；
 * 悬停或聚焦一支队伍时高亮它整条晋级路线。
 */
export function FixturesBoard({
  rounds,
  initialRound = 0,
  columns,
  thirdPlace,
  title = "淘汰赛对阵",
  className,
}: FixturesBoardProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [announcement, setAnnouncement] = React.useState("");

  React.useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visible = Math.max(1, Math.min(rounds.length, columns ?? (width > 0 && width < 560 ? 1 : width < 820 ? 2 : 3)));
  const maxStart = Math.max(0, rounds.length - visible);
  const [start, setStart] = React.useState(() => Math.min(Math.max(0, initialRound), maxStart));
  const first = Math.min(start, maxStart);

  const go = (delta: 1 | -1) => {
    const next = Math.min(maxStart, Math.max(0, first + delta));
    if (next === first) return;
    setDirection(delta);
    setStart(next);
    const last = rounds[Math.min(rounds.length - 1, next + visible - 1)].name;
    setAnnouncement(visible === 1 ? `显示${rounds[next].name}` : `显示${rounds[next].name}到${last}`);
  };

  /* ---------- 布局：最左一列等距排开，后面每列在来源比赛中间 ---------- */

  const colWidth = width > 0 ? (width - COL_GAP * (visible - 1)) / visible : 220;
  const baseCount = rounds[first]?.matches.length ?? 1;
  const stageHeight = baseCount * SLOT;
  const centerY = (j: number, k: number) => (k + 0.5) * SLOT * 2 ** j;
  const shown = rounds.slice(first, first + visible).map((round, j) => ({ round, j, index: first + j }));

  /* ---------- 连线 ---------- */

  const paths: { key: string; d: string; on: boolean; dim: boolean }[] = [];
  shown.forEach(({ round, j, index }) => {
    if (j === 0) return;
    const prev = rounds[index - 1];
    round.matches.forEach((match, k) => {
      const tx = j * (colWidth + COL_GAP);
      const ty = centerY(j, k);
      [2 * k, 2 * k + 1].forEach((f) => {
        const feeder = prev.matches[f];
        if (!feeder) return;
        const fx = (j - 1) * (colWidth + COL_GAP) + colWidth;
        const fy = centerY(j - 1, f);
        const mx = fx + COL_GAP / 2;
        const team = feeder.winner ? feeder[feeder.winner].team?.id : undefined;
        const on = highlight != null && team === highlight;
        paths.push({ key: `${index}-${k}-${f}`, d: `M ${fx} ${fy} H ${mx} V ${ty} H ${tx}`, on, dim: highlight != null && !on });
      });
    });
  });

  /* ---------- 触屏横滑翻页 ---------- */

  const gate = useDragGate(stageRef, "x");
  const tapGuard = useTapGuard();
  const swipe = React.useRef<{ x: number } | null>(null);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    gate.down(event, (origin) => {
      swipe.current = { x: origin.clientX };
    });
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    if (gate.move(event) && swipe.current) tapGuard.markDragged();
  };
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") return;
    const result = gate.up(event);
    const s = swipe.current;
    swipe.current = null;
    if (!result.dragged || !s) return;
    const dx = event.clientX - s.x;
    if (dx < -48) go(1);
    else if (dx > 48) go(-1);
  };

  const onStageKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  };

  const recipe = panelRecipe(reduce, "x", direction);
  const champion = (() => {
    const final = rounds[rounds.length - 1]?.matches[0];
    return final?.winner ? final[final.winner].team : null;
  })();

  return (
    <section aria-label={title} data-slot="fixtures-board" className={cn("w-full rounded-2xl border border-line bg-surface", className)}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium text-fg">{title}</h2>
          <p className="truncate text-xs text-fg-muted">
            {champion ? (
              <span className="inline-flex items-center gap-1">
                <Trophy className="size-3.5 text-warning" aria-hidden />
                冠军：{champion.name}
              </span>
            ) : (
              `${rounds[first]?.name ?? ""}${visible > 1 ? ` 至 ${rounds[first + visible - 1]?.name ?? ""}` : ""}`
            )}
          </p>
        </div>
        <motion.button
          type="button"
          aria-label="上一轮"
          disabled={first === 0}
          onClick={() => go(-1)}
          whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
          className="flex size-8 items-center justify-center rounded-full border border-line text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-35"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </motion.button>
        <motion.button
          type="button"
          aria-label="下一轮"
          disabled={first >= maxStart}
          onClick={() => go(1)}
          whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
          className="flex size-8 items-center justify-center rounded-full border border-line text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-35"
        >
          <ChevronRight className="size-4" aria-hidden />
        </motion.button>
      </div>

      <div className="px-4 pb-4 pt-3">
        <div
          ref={stageRef}
          tabIndex={0}
          aria-label="对阵图，左右键翻页"
          onKeyDown={onStageKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          {...tapGuard.handlers}
          className="relative touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          {/* 轮次标题 */}
          <div className="relative mb-2 h-5">
            <AnimatePresence initial={false} custom={direction}>
              {shown.map(({ round, j, index }) => (
                <motion.span
                  key={index}
                  aria-hidden
                  initial={recipe.initial}
                  animate={{ ...recipe.animate, left: j * (colWidth + COL_GAP) }}
                  exit={recipe.exit}
                  transition={reduce ? FADE_REDUCED_IN : SPRING_SMOOTH}
                  className="absolute top-0 text-xs font-medium text-fg-muted"
                  style={{ width: colWidth }}
                >
                  {round.name}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <motion.div
            className="relative"
            initial={false}
            animate={{ height: stageHeight }}
            transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
          >
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
              {paths.map((p) => (
                <motion.path
                  key={p.key}
                  initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ d: p.d, pathLength: 1, opacity: 1 }}
                  transition={reduce ? { duration: 0 } : { ...SPRING_SMOOTH, opacity: EASE_OUT }}
                  className={cn(
                    !reduce && "transition-[stroke,stroke-width] duration-200",
                    !reduce && p.on ? "stroke-accent" : "stroke-line-strong",
                    p.dim && "opacity-35"
                  )}
                  strokeWidth={!reduce && p.on ? 2 : 1.25}
                />
              ))}
            </svg>

            <AnimatePresence initial={false} custom={direction}>
              {shown.map(({ round, j, index }) => (
                <motion.div
                  key={index}
                  initial={recipe.initial}
                  animate={{ ...recipe.animate, x: j * (colWidth + COL_GAP) }}
                  exit={recipe.exit}
                  transition={reduce ? FADE_REDUCED_IN : SPRING_SMOOTH}
                  className="absolute left-0 top-0"
                  style={{ width: colWidth }}
                >
                  <ul aria-label={round.name}>
                    {round.matches.map((match, k) => (
                      <MatchCard
                        key={match.id}
                        match={match}
                        roundName={round.name}
                        highlight={highlight}
                        onHighlight={setHighlight}
                        y={centerY(j, k) - CARD_H / 2}
                        reduce={reduce}
                      />
                    ))}
                  </ul>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        {thirdPlace && (
          <div className="mt-5 border-t border-line pt-3">
            <h3 className="mb-2 text-xs font-medium text-fg-muted">季军赛</h3>
            <ul aria-label="季军赛" className="w-full max-w-[16rem]">
              <MatchCard match={thirdPlace} roundName="季军赛" highlight={highlight} onHighlight={setHighlight} />
            </ul>
          </div>
        )}
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
