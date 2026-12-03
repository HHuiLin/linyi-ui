"use client";

import { FixturesBoard, type FixtureMatch, type FixtureRound, type FixtureTeam } from "./component";

const NAMES = ["北岸", "南湖", "东川", "西岭", "青石", "白塔", "赤峰", "云港", "松原", "柳湾", "金沙", "银滩", "雪原", "星城", "月溪", "风谷"];
const T: FixtureTeam[] = NAMES.map((name, i) => ({ id: `t${i}`, name, tone: (i % 8) + 1 }));

/** 第一轮：比分固定，看起来像真的打过 */
const R16_SCORES: [number, number, number?, number?][] = [
  [2, 1], [0, 1], [3, 3, 4, 3], [1, 0], [2, 0], [1, 2], [0, 0, 2, 4], [3, 1],
];

function build(): { rounds: FixtureRound[]; third: FixtureMatch } {
  const r16: FixtureMatch[] = R16_SCORES.map(([a, b, pa, pb], k) => {
    const winner: "home" | "away" = a > b || (a === b && (pa ?? 0) > (pb ?? 0)) ? "home" : "away";
    return {
      id: `r16-${k}`,
      home: { team: T[2 * k], score: a, penalties: pa ?? null },
      away: { team: T[2 * k + 1], score: b, penalties: pb ?? null },
      winner,
    };
  });
  const win = (m: FixtureMatch) => m[m.winner!].team;
  const lose = (m: FixtureMatch) => m[m.winner === "home" ? "away" : "home"].team;
  const qfScores: [number, number][] = [[1, 0], [2, 3], [1, 1], [2, 0]];
  const qf: FixtureMatch[] = qfScores.map(([a, b], k) => ({
    id: `qf-${k}`,
    home: { team: win(r16[2 * k]), score: a, penalties: k === 2 ? 5 : null },
    away: { team: win(r16[2 * k + 1]), score: b, penalties: k === 2 ? 4 : null },
    winner: a > b || k === 2 ? "home" : "away",
  }));
  const sf: FixtureMatch[] = [
    { id: "sf-0", home: { team: win(qf[0]), score: 2 }, away: { team: win(qf[1]), score: 1 }, winner: "home" },
    { id: "sf-1", home: { team: win(qf[2]), score: 0 }, away: { team: win(qf[3]), score: 1 }, winner: "away" },
  ];
  const final: FixtureMatch = {
    id: "final",
    home: { team: win(sf[0]), score: null },
    away: { team: win(sf[1]), score: null },
    time: "周日 20:00",
  };
  const third: FixtureMatch = {
    id: "third",
    home: { team: lose(sf[0]), score: null },
    away: { team: lose(sf[1]), score: null },
    time: "周六 18:00",
  };
  return {
    rounds: [
      { name: "十六强", matches: r16 },
      { name: "八强", matches: qf },
      { name: "半决赛", matches: sf },
      { name: "决赛", matches: [final] },
    ],
    third,
  };
}

const DATA = build();

export interface FixturesBoardDemoProps {
  compact?: boolean;
}

export function FixturesBoardDemo({ compact = false }: FixturesBoardDemoProps) {
  return (
    <div className="w-full max-w-4xl">
      <FixturesBoard
        title="城市杯淘汰赛"
        rounds={DATA.rounds}
        initialRound={compact ? 1 : 0}
        thirdPlace={compact ? undefined : DATA.third}
      />
    </div>
  );
}
