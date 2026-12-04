"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SNAPPY, panelRecipe } from "@/lib/motion";

export type DynastyKey = "zhou" | "han" | "song" | "ming" | "qing";

export interface DynastyPaletteStudioProps {
  dynasty?: DynastyKey;
  onDynastyChange?: (next: DynastyKey) => void;
  compact?: boolean;
  className?: string;
}

interface DynastyTheme {
  key: DynastyKey;
  label: string;
  seal: string;
  eraTag: string;
  title: string;
  swatch: string;
  bg: string;
  surface: string;
  fg: string;
  fgSub: string;
  accent: string;
  border: string;
  tokens: string;
}

const DYNASTIES: Record<DynastyKey, DynastyTheme> = {
  zhou: {
    key: "zhou",
    label: "商周 · 青铜错金",
    seal: "周",
    eraTag: "SHANG–ZHOU BRONZE",
    title: "氧化铜绿与错金银铭文质感",
    swatch: "var(--oriental-dynasty-zhou-swatch, #2B3C36)",
    bg: "radial-gradient(120% 95% at 24% 16%, var(--oriental-dynasty-zhou-bg-1, #2B3B35) 0%, var(--oriental-dynasty-zhou-bg-2, #17201D) 60%, var(--oriental-dynasty-zhou-bg-3, #101614) 100%)",
    surface: "rgba(255, 250, 236, 0.06)",
    fg: "var(--oriental-dynasty-zhou-fg, #F0EAE0)",
    fgSub: "rgba(240, 234, 224, 0.68)",
    accent: "var(--oriental-dynasty-zhou-accent, #D1B276)",
    border: "rgba(209, 178, 118, 0.34)",
    tokens: `--bg-canvas: #161F1C;\n--bg-surface: #1F2B27;\n--accent: #D1B276;\n--patina: #3D6E61;`, // verify-registry: allow-hex 供用户复制的变量代码片段，属内容数据
  },
  han: {
    key: "han",
    label: "汉唐 · 朱漆螺钿",
    seal: "唐",
    eraTag: "HAN–TANG LACQUER",
    title: "曜黑推光大漆与朱砂螺钿微光",
    swatch: "var(--oriental-dynasty-han-swatch, #8E261C)",
    bg: "radial-gradient(120% 95% at 24% 14%, var(--oriental-dynasty-han-bg-1, #261B19) 0%, var(--oriental-dynasty-han-bg-2, #15100F) 60%, var(--oriental-dynasty-han-bg-3, #0D0A09) 100%)",
    surface: "rgba(255, 240, 232, 0.06)",
    fg: "var(--oriental-dynasty-han-fg, #F4EDE4)",
    fgSub: "rgba(244, 237, 228, 0.68)",
    accent: "var(--oriental-dynasty-han-accent, #C84230)",
    border: "rgba(200, 66, 48, 0.38)",
    tokens: `--bg-canvas: #14100F;\n--bg-surface: #1E1716;\n--accent: #C84230;\n--nacre: #9ACBC2;`, // verify-registry: allow-hex 供用户复制的变量代码片段，属内容数据
  },
  song: {
    key: "song",
    label: "宋代 · 素宣天青",
    seal: "宋",
    eraTag: "SONG XUAN & RU WARE",
    title: "温润楮纸底色配汝窑天青与朱印",
    swatch: "var(--oriental-dynasty-song-swatch, #8BA8A5)",
    bg: "radial-gradient(120% 95% at 22% 14%, var(--oriental-dynasty-song-bg-1, #FDFCF8) 0%, var(--oriental-dynasty-song-bg-2, #F4F0E6) 58%, var(--oriental-dynasty-song-bg-3, #E9E4D8) 100%)",
    surface: "rgba(54, 44, 30, 0.05)",
    fg: "var(--oriental-dynasty-song-fg, #1F1C18)",
    fgSub: "rgba(31, 28, 24, 0.65)",
    accent: "var(--oriental-dynasty-song-accent, #5A7F7A)",
    border: "rgba(54, 44, 30, 0.16)",
    tokens: `--bg-canvas: #EFECE4;\n--bg-surface: #F9F7F1;\n--accent: #C23B26;\n--celadon: #5A7F7A;`, // verify-registry: allow-hex 供用户复制的变量代码片段，属内容数据
  },
  ming: {
    key: "ming",
    label: "明代 · 素漆花梨",
    seal: "明",
    eraTag: "MING ROSEWOOD",
    title: "黄花梨暖木包浆与苏作园林留白",
    swatch: "var(--oriental-dynasty-ming-swatch, #755238)",
    bg: "radial-gradient(120% 95% at 24% 14%, var(--oriental-dynasty-ming-bg-1, #F7F1E7) 0%, var(--oriental-dynasty-ming-bg-2, #ECE2D2) 58%, var(--oriental-dynasty-ming-bg-3, #E0D3BF) 100%)",
    surface: "rgba(104, 72, 46, 0.07)",
    fg: "var(--oriental-dynasty-ming-fg, #2A1F16)",
    fgSub: "rgba(42, 31, 22, 0.68)",
    accent: "var(--oriental-dynasty-ming-accent, #755238)",
    border: "rgba(117, 82, 56, 0.28)",
    tokens: `--bg-canvas: #F3ECE0;\n--bg-surface: #FAF5EC;\n--accent: #755238;\n--seal: #A33526;`, // verify-registry: allow-hex 供用户复制的变量代码片段，属内容数据
  },
  qing: {
    key: "qing",
    label: "清代 · 霁蓝掐丝",
    seal: "清",
    eraTag: "QING COBALT & FILIGREE",
    title: "官窑深霁蓝釉面配克制景泰细金",
    swatch: "var(--oriental-dynasty-qing-swatch, #223A5C)",
    bg: "radial-gradient(120% 95% at 26% 16%, var(--oriental-dynasty-qing-bg-1, #233B5D) 0%, var(--oriental-dynasty-qing-bg-2, #15243A) 60%, var(--oriental-dynasty-qing-bg-3, #0E1828) 100%)",
    surface: "rgba(255, 248, 232, 0.07)",
    fg: "var(--oriental-dynasty-qing-fg, #F1EFEA)",
    fgSub: "rgba(241, 239, 234, 0.68)",
    accent: "var(--oriental-dynasty-qing-accent, #CFAF72)",
    border: "rgba(207, 175, 114, 0.36)",
    tokens: `--bg-canvas: #132136;\n--bg-surface: #1B2E4A;\n--accent: #CFAF72;\n--cobalt: #2B4A73;`, // verify-registry: allow-hex 供用户复制的变量代码片段，属内容数据
  },
};

const DYNASTY_ORDER: DynastyKey[] = ["zhou", "han", "song", "ming", "qing"];

export function DynastyPaletteStudio({
  dynasty,
  onDynastyChange,
  compact = false,
  className,
}: DynastyPaletteStudioProps) {
  const uid = React.useId();
  const reduce = !!useReducedMotion();
  const specimenMotion = panelRecipe(reduce);
  const [internal, setInternal] = React.useState<DynastyKey>(dynasty ?? "song");
  const [copied, setCopied] = React.useState(false);
  // 提示复位定时器：重复触发时先清除旧定时器，卸载时统一清理，避免提前复位与卸载后更新状态
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    []
  );

  React.useEffect(() => {
    if (dynasty) setInternal(dynasty);
  }, [dynasty]);

  const activeKey = dynasty ?? internal;
  const active = DYNASTIES[activeKey];

  const selectDynasty = (next: DynastyKey) => {
    setInternal(next);
    onDynastyChange?.(next);
  };

  const copyTokens = async () => {
    try {
      await navigator.clipboard.writeText(active.tokens);
      setCopied(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[272px] space-y-2", className)}>
        <div
          className="rounded-[14px] p-3.5 transition duration-400"
          style={{
            background: active.bg,
            color: active.fg,
            border: `1px solid ${active.border}`,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-serif text-xs font-medium">{active.label}</span>
            <span
              className="h-5 w-5 rounded-[4px] flex items-center justify-center font-serif text-[10px] text-white"
              style={{ background: active.accent }}
            >
              {active.seal}
            </span>
          </div>
          <p className="mt-2 text-[11px]" style={{ color: active.fgSub }}>
            {active.title}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="朝代材质预设"
          className="flex items-center justify-between gap-1 rounded-pill border border-line bg-surface p-1"
        >
          {DYNASTY_ORDER.map((key) => {
            const item = DYNASTIES[key];
            const on = key === activeKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-label={item.label}
                onClick={() => selectDynasty(key)}
                className="relative flex-1 rounded-pill py-1 flex items-center justify-center gap-1 text-[10px] font-serif cursor-pointer transition-colors"
                style={{
                  color: on ? "var(--fg-primary)" : "var(--fg-muted)",
                }}
              >
                {on && (
                  <motion.span
                    layoutId={`dynasty-compact-pill-${uid}`}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill bg-well"
                  />
                )}
                <span className="relative z-10 h-2 w-2 rounded-full" style={{ background: item.swatch }} />
                <span className="relative z-10">{item.seal}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-[640px] grid grid-cols-1 md:grid-cols-12 gap-3", className)}>
      {/* Dynasty Selector List */}
      <div role="tablist" aria-label="历代东方材质列表" className="md:col-span-5 flex flex-col gap-1.5">
        {DYNASTY_ORDER.map((key) => {
          const item = DYNASTIES[key];
          const on = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => selectDynasty(key)}
              className={cn(
                "relative w-full rounded-[11px] border px-3 py-2.5 flex items-center justify-between text-xs cursor-pointer transition-colors",
                on
                  ? "border-accent-border text-fg"
                  : "border-line bg-surface-2/60 text-fg-secondary hover:border-line-strong"
              )}
            >
              {on && (
                <motion.span
                  layoutId={`dynasty-list-pill-${uid}`}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-[10px] bg-surface shadow-panel"
                />
              )}
              <span className="relative z-10 flex items-center gap-2 font-serif font-medium">
                <span
                  className="h-3 w-3 rounded-full border border-black/15 flex-shrink-0"
                  style={{ background: item.swatch }}
                />
                <span>{item.label}</span>
              </span>
              <span className="relative z-10 font-mono-num text-[10px] opacity-60">{item.seal}</span>
            </button>
          );
        })}
      </div>

      {/* Live Tactile Material Specimen */}
      <div
        className="md:col-span-7 rounded-[16px] p-5 flex flex-col justify-between transition duration-500 overflow-hidden"
        style={{
          background: active.bg,
          color: active.fg,
          border: `1px solid ${active.border}`,
          boxShadow: "0 18px 36px -20px rgba(0, 0, 0, 0.44)",
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={active.key}
            {...specimenMotion}
            className="flex flex-1 flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono-num text-[10px] tracking-[0.16em]" style={{ color: active.fgSub }}>
                  {active.eraTag}
                </div>
                <h3 className="mt-1 font-serif text-lg font-medium">{active.title}</h3>
              </div>
              <span
                className="h-8 w-8 rounded-[6px] flex items-center justify-center font-serif text-xs font-semibold text-white flex-shrink-0"
                style={{ background: active.accent }}
              >
                {active.seal}
              </span>
            </div>

            <pre
              className="my-4 rounded-[10px] p-3 font-mono-num text-[11px] leading-relaxed overflow-x-auto"
              style={{ background: active.surface, border: `1px solid ${active.border}` }}
            >
              {active.tokens}
            </pre>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px]" style={{ color: active.fgSub }}>
                历代东方材质 Token 预设
              </span>
              <motion.button
                type="button"
                whileTap={reduce ? undefined : { scale: 0.94 }}
                transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                onClick={copyTokens}
                className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-90"
                style={{ background: active.accent, color: "var(--oriental-dynasty-action-fg, #FFFFFF)" }}
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? "已复制 Token" : "复制 CSS"}</span>
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
