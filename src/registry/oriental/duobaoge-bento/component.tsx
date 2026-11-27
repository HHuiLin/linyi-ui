"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export type CabinetTone = "xuan" | "rosewood";

export interface DuobaogeItem {
  id: string;
  slot: string;
  name: string;
  era: string;
  detail: string;
}

export interface DuobaogeBentoProps {
  cabinetTone?: CabinetTone;
  items?: DuobaogeItem[];
  compact?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: DuobaogeItem[] = [
  {
    id: "moon",
    slot: "月格",
    name: "霁蓝釉梅瓶",
    era: "清 · 官窑",
    detail: "深沉霁蓝釉色配圆形月格留白，作为主视觉焦点位呈现沉静秩序。",
  },
  {
    id: "beam",
    slot: "高格",
    name: "掐丝珐琅香插",
    era: "清 · 宫造",
    detail: "提炼极细铜丝几何轮廓，剔除繁复纹饰，保留克制金属边线。",
  },
  {
    id: "jade",
    slot: "错格",
    name: "羊脂白玉印",
    era: "清 · 和田",
    detail: "温润油脂半透明质感，适合放置高频微交互或核心权益摘要。",
  },
  {
    id: "inkstone",
    slot: "立格",
    name: "端溪老坑砚",
    era: "清 · 肇庆",
    detail: "深墨暗色反差立格，平衡整柜视觉重心，承载关键指标或反色入口。",
  },
  {
    id: "secret",
    slot: "暗格",
    name: "典藏秘录",
    era: "机关暗屉",
    detail: "点击任意格位均可如清宫多宝格般平滑开启底部暗格，查看隐藏参数与工艺考据。",
  },
];

export function DuobaogeBento({
  cabinetTone = "xuan",
  items = DEFAULT_ITEMS,
  compact = false,
  className,
}: DuobaogeBentoProps) {
  const [activeId, setActiveId] = React.useState<string>("moon");
  const current = items.find((i) => i.id === activeId) ?? items[0];
  const dark = cabinetTone === "rosewood";

  const frameBg = dark ? "var(--oriental-duobaoge-rosewood-frame-bg, #241914)" : "var(--bg-well)";
  const cellBg = dark ? "var(--oriental-duobaoge-rosewood-cell-bg, #1A130F)" : "var(--bg-surface)";
  const cellFg = dark ? "var(--oriental-duobaoge-rosewood-cell-fg, #F2EBE0)" : "var(--fg-primary)";
  const cellSub = dark ? "var(--oriental-duobaoge-rosewood-cell-sub, #A99B8C)" : "var(--fg-secondary)";
  const cellBorder = dark ? "rgba(222, 192, 146, 0.18)" : "var(--line-subtle)";

  return (
    <div
      className={cn(
        "w-full rounded-[18px] p-2.5 space-y-2 transition-colors duration-300",
        compact ? "max-w-[274px]" : "max-w-[560px]",
        className
      )}
      style={{
        background: frameBg,
        border: `1px solid ${cellBorder}`,
      }}
    >
      {/* Asymmetric Curio Cabinet Grid */}
      <div
        role="tablist"
        aria-label="多宝格展柜格位"
        className={cn("grid grid-cols-12 grid-rows-6 gap-1.5", compact ? "h-[144px]" : "h-[228px]")}
      >
        {/* Moon Niche (月格) */}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "moon"}
          aria-label={`月格：${items[0].name}`}
          onClick={() => setActiveId("moon")}
          className="col-span-5 row-span-4 rounded-[10px] p-2.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition"
          style={{
            background: cellBg,
            color: cellFg,
            border: activeId === "moon" ? "1px solid var(--accent)" : `1px solid ${cellBorder}`,
          }}
        >
          <span
            className={cn(
              "rounded-full flex items-center justify-center font-serif transition-transform duration-300",
              compact ? "h-10 w-10 text-[11px]" : "h-16 w-16 text-xs",
              activeId === "moon" && "scale-105"
            )}
            style={{
              background: "radial-gradient(circle at 35% 28%, var(--oriental-duobaoge-moon-bg-1, #34547E) 0%, var(--oriental-duobaoge-moon-bg-2, #182942) 100%)",
              color: "var(--oriental-duobaoge-moon-fg, #F3EFE6)",
              boxShadow: "inset 0 2px 4px rgba(255,255,255,0.22)",
            }}
          >
            月格
          </span>
          {!compact && <span className="font-serif text-[11px]">{items[0].name}</span>}
        </button>

        {/* Upper Beam Shelf (高格) */}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "beam"}
          aria-label={`高格：${items[1].name}`}
          onClick={() => setActiveId("beam")}
          className="col-span-7 row-span-2 rounded-[10px] px-3 flex items-center justify-between text-left cursor-pointer transition"
          style={{
            background: cellBg,
            color: cellFg,
            border: activeId === "beam" ? "1px solid var(--accent)" : `1px solid ${cellBorder}`,
          }}
        >
          <span className="font-serif text-xs truncate">{items[1].name}</span>
          <span className="font-mono-num text-[10px]" style={{ color: cellSub }}>
            高格
          </span>
        </button>

        {/* Staggered Mid Shelf (错格) */}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "jade"}
          aria-label={`错格：${items[2].name}`}
          onClick={() => setActiveId("jade")}
          className="col-span-4 row-span-4 rounded-[10px] p-2.5 flex flex-col justify-between text-left cursor-pointer transition"
          style={{
            background: cellBg,
            color: cellFg,
            border: activeId === "jade" ? "1px solid var(--accent)" : `1px solid ${cellBorder}`,
          }}
        >
          <span className="font-mono-num text-[10px]" style={{ color: "var(--accent)" }}>
            错格
          </span>
          <span className="font-serif text-xs leading-snug">{items[2].name}</span>
        </button>

        {/* Tall Vertical Dark Niche (立格) */}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "inkstone"}
          aria-label={`立格：${items[3].name}`}
          onClick={() => setActiveId("inkstone")}
          className="col-span-3 row-span-4 rounded-[10px] p-2 flex items-center justify-center cursor-pointer transition"
          style={{
            background: dark ? "var(--oriental-duobaoge-rosewood-inkstone-bg, #0D0A08)" : "var(--oriental-duobaoge-inkstone-bg, #1D1B18)",
            color: "var(--oriental-duobaoge-inkstone-fg, #F3EFE6)",
            border: activeId === "inkstone" ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <span
            className="font-serif text-xs tracking-[0.22em]"
            style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
          >
            {items[3].name.slice(0, 3)}
          </span>
        </button>

        {/* Concealed Drawer Pull (暗格) */}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === "secret"}
          aria-label={`暗格抽屉：${items[4].name}`}
          onClick={() => setActiveId("secret")}
          className="col-span-5 row-span-2 rounded-[10px] px-2.5 flex items-center justify-between text-xs cursor-pointer transition"
          style={{
            background: "var(--accent-soft)",
            color: "var(--accent)",
            border: "1px solid var(--accent-border)",
          }}
        >
          <span className="font-serif text-[11px] font-medium">暗格抽屉</span>
          <span className="font-mono-num text-[10px]">启 →</span>
        </button>
      </div>

      {/* Sliding Secret Drawer Detail Strip */}
      <div
        role="tabpanel"
        aria-live="polite"
        className="overflow-hidden rounded-[10px] px-3 py-2"
        style={{ background: cellBg, border: `1px solid ${cellBorder}` }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            transition={SPRING_SNAPPY}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-serif font-semibold flex-shrink-0" style={{ color: "var(--accent)" }}>
                {current.slot} · {current.name}
              </span>
              {!compact && (
                <span className="truncate" style={{ color: cellSub }}>
                  {current.detail}
                </span>
              )}
            </div>
            <span className="font-mono-num text-[10px] flex-shrink-0" style={{ color: cellSub }}>
              {current.era}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
