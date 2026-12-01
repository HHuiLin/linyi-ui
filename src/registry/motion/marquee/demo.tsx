"use client";

import { Marquee, type MarqueeProps } from "./component";

export interface MarqueeDemoProps {
  direction?: MarqueeProps["direction"];
  reverse?: boolean;
  pauseOnHover?: boolean;
  speed?: number;
  compact?: boolean;
}

const TEAMS = ["青檀出版", "云栖实验室", "松间设计", "北辰数据", "听澜音乐", "南屏建筑", "知白文创", "砚田教育"];

const NOTES = [
  { who: "林知夏 · 设计", text: "浅色和深色切一下就能对比，省了很多来回。" },
  { who: "周砚 · 后端", text: "MCP 直接查到属性契约，不用翻源码。" },
  { who: "何清 · 测试", text: "键盘和读屏的用例写好了，回归很快。" },
  { who: "宋岚 · 产品", text: "区块拼一下就是能评审的页面。" },
];

export function MarqueeDemo({
  direction = "horizontal",
  reverse = false,
  pauseOnHover = true,
  speed = 40,
  compact = false,
}: MarqueeDemoProps) {
  if (direction === "vertical") {
    return (
      <Marquee direction="vertical" reverse={reverse} pauseOnHover={pauseOnHover} speed={speed} className="h-56 w-full max-w-[300px]">
        {NOTES.map((n) => (
          <figure key={n.who} className="rounded-well border border-line bg-surface p-3 text-xs">
            <blockquote className="text-fg">{n.text}</blockquote>
            <figcaption className="mt-1.5 text-[11px] text-fg-muted">{n.who}</figcaption>
          </figure>
        ))}
      </Marquee>
    );
  }

  return (
    <div className="w-full space-y-3">
      <Marquee reverse={reverse} pauseOnHover={pauseOnHover} speed={speed} gap="2.5rem">
        {TEAMS.map((name) => (
          <span key={name} className="whitespace-nowrap font-serif-ed text-lg text-fg-secondary">
            {name}
          </span>
        ))}
      </Marquee>
      {!compact && (
        <Marquee reverse={!reverse} pauseOnHover={pauseOnHover} speed={speed * 0.8}>
          {NOTES.map((n) => (
            <span key={n.who} className="whitespace-nowrap rounded-pill border border-line bg-surface px-3 py-1 text-xs text-fg-secondary">
              {n.text}
            </span>
          ))}
        </Marquee>
      )}
    </div>
  );
}
