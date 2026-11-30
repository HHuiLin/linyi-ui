"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ExternalLink, Volume2, VolumeX } from "lucide-react";
import {
  SECTION_META,
  getCatalogItem,
  type CatalogItem,
  type CatalogSection,
} from "@/data/catalog";
import { SPRING_KEYCAP } from "@/lib/motion";
import { playSound, type SoundEffectName } from "@/lib/sound";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { CopyButton } from "@/components/ui/copy-button";
import { ProBadge } from "@/components/ui/pro-badge";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { preloadPreview } from "@/components/previews/preload-preview";
import { LazyStage } from "@/components/ui/lazy-stage";
import { useApp } from "@/components/app-provider";

type PM = "bun" | "npm" | "pnpm" | "yarn";
type CliMode = "url" | "namespace";

const PM_OPTIONS = [
  { id: "bun" as PM, label: "bun" },
  { id: "npm" as PM, label: "npm" },
  { id: "pnpm" as PM, label: "pnpm" },
  { id: "yarn" as PM, label: "yarn" },
] as const;

const CLI_MODE_OPTIONS = [
  { id: "url" as CliMode, label: "免配置直链" },
  { id: "namespace" as CliMode, label: "@linyi-ui 命名空间" },
] as const;

interface SoundEntry {
  name: SoundEffectName;
  label: string;
  keyHint: string;
  usage: string;
  synth: string;
}

const SOUND_CATALOG: readonly SoundEntry[] = [
  { name: "tap", label: "轻触", keyHint: "1", usage: "导航、胶囊与常规点击反馈", synth: "带通噪声 + 正弦下降" },
  { name: "type", label: "机械按键", keyHint: "2", usage: "键帽按下与打字反馈", synth: "三角低频 + 瞬态点击" },
  { name: "keyup", label: "回弹抬起", keyHint: "3", usage: "机械按键释放声", synth: "高通噪声 + 轻短正弦" },
  { name: "toggle", label: "拨动开关", keyHint: "4", usage: "开关、状态切换与选项勾选", synth: "双向升降频（支持 on/off）" },
  { name: "stamp", label: "落印", keyHint: "5", usage: "朱砂印鉴按压与厚纸盖章", synth: "低频共鸣 + 低通冲击" },
  { name: "downloadStart", label: "开始下载", keyHint: "6", usage: "任务启动与进度触发", synth: "上升短正弦 + 轻噪声" },
  { name: "success", label: "完成提示", keyHint: "7", usage: "下载完成、复制与保存成功", synth: "C6 → E6 双音泛音" },
  { name: "pop", label: "轻弹", keyHint: "8", usage: "气泡展开、卡片切出与点赞", synth: "快速上扫正弦" },
  { name: "bell", label: "清磬", keyHint: "9", usage: "提醒通知与东方器物击磬", synth: "非谐波金属泛音衰减" },
  { name: "bubble", label: "水泡", keyHint: "0", usage: "液态交互、点茶与悬浮波纹", synth: "共振上扫水滴声" },
  { name: "wood", label: "竹木", keyHint: "-", usage: "简册翻页、多宝格与器物轻叩", synth: "空腔三角波 + 窄带敲击" },
];

const SOUND_COMPONENT_REFS: { section: CatalogSection; slug: string }[] = [
  { section: "motion", slug: "sound-pad" },
  { section: "motion", slug: "sparkline-chart" },
  { section: "motion", slug: "swipe-card-stack" },
  { section: "motion", slug: "download-button" },
  { section: "agents", slug: "voice-orb" },
  { section: "blocks", slug: "beam-flow" },
];

export function SoundsClient() {
  const { theme, soundEnabled, toggleSound, cmdOpen } = useApp();
  const [pm, setPm] = useState<PM>("bun");
  const [cliMode, setCliMode] = useState<CliMode>("url");
  const [activeSound, setActiveSound] = useState<SoundEffectName | null>(null);
  const [toggleState, setToggleState] = useState(true);
  const [playCount, setPlayCount] = useState<Record<string, number>>({});
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const soundItems = useMemo<CatalogItem[]>(() => {
    return SOUND_COMPONENT_REFS.map((ref) => getCatalogItem(ref.section, ref.slug)).filter(
      (item): item is CatalogItem => Boolean(item)
    );
  }, []);

  useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    []
  );

  const triggerSound = useCallback(
    (name: SoundEffectName) => {
      if (name === "toggle") {
        setToggleState((prev) => {
          const next = !prev;
          playSound("toggle", { on: next });
          return next;
        });
      } else {
        playSound(name);
      }
      setActiveSound(name);
      setPlayCount((prev) => ({ ...prev, [name]: (prev[name] ?? 0) + 1 }));
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setActiveSound((cur) => (cur === name ? null : cur));
      }, 150);
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (cmdOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      const match = SOUND_CATALOG.find((s) => s.keyHint === e.key);
      if (match) {
        e.preventDefault();
        triggerSound(match.name);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen, triggerSound]);

  const target = cliMode === "url" ? "https://linyiui.cn/r/sound.json" : "@linyi-ui/sound";
  const cliCmd =
    pm === "bun"
      ? `bunx --bun shadcn@latest add ${target}`
      : pm === "pnpm"
      ? `pnpm dlx shadcn@latest add ${target}`
      : pm === "yarn"
      ? `yarn dlx shadcn@latest add ${target}`
      : `npx shadcn@latest add ${target}`;

  return (
    <div className="space-y-9">
      <div className="space-y-4">
        <div className="font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
          Web Audio API · 11 种实时合成交互音效 · 零外部音频文件
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">交互音效</h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
              内置于 src/lib/sound.ts，采用 Web Audio API 实时合成，无需加载 .mp3 或 .wav 文件；点击下方按键或按键盘 1–9、0、- 即可试听。
            </p>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            className="ui-btn ui-btn-default h-9 px-3.5 text-xs flex-shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
            )}
            <span>{soundEnabled ? "全局音效：已开启" : "全局音效：已静音（点击开启）"}</span>
          </button>
        </div>
      </div>

      {/* Interactive 11-Sound Keyboard Board */}
      <section className="space-y-3" aria-label="11 种 Web Audio 实时合成音试听板">
        <div className="flex items-center justify-between gap-2">
          <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
            合成音试听板 ({SOUND_CATALOG.length})
          </div>
          {!soundEnabled && (
            <span className="text-[11px]" style={{ color: "var(--accent)" }}>
              当前处于静音状态，请先开启全局音效再试听
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {SOUND_CATALOG.map((item) => {
            const pressed = activeSound === item.name;
            const count = playCount[item.name] ?? 0;
            return (
              <motion.button
                key={item.name}
                type="button"
                onClick={() => triggerSound(item.name)}
                animate={{ scale: pressed ? 0.97 : 1, y: pressed ? 1.5 : 0 }}
                transition={SPRING_KEYCAP}
                className="specimen-panel p-3.5 text-left flex flex-col justify-between gap-3 cursor-pointer min-h-[112px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
                style={
                  pressed
                    ? { borderColor: "var(--accent-border)" }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono-num text-xs font-medium"
                    style={{ color: pressed ? "var(--accent)" : "var(--fg-primary)" }}
                  >
                    {item.name}
                  </span>
                  <kbd
                    className="font-mono-num text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      background: "var(--bg-well)",
                      border: "1px solid var(--line-subtle)",
                      color: "var(--fg-muted)",
                    }}
                  >
                    {item.keyHint}
                  </kbd>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold">{item.label}</span>
                    {count > 0 && (
                      <span className="font-mono-num text-[10px]" style={{ color: "var(--accent)" }}>
                        ×{count}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] leading-snug" style={{ color: "var(--fg-secondary)" }}>
                    {item.usage}
                  </p>
                  <div className="font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                    {item.name === "toggle"
                      ? `${item.synth} · 下次 ${toggleState ? "关" : "开"}`
                      : item.synth}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* sound.json CLI Install Card */}
      <section className="specimen-panel p-4 space-y-3" aria-label="安装音效引擎">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold">安装音效引擎（lib/sound.ts）</h2>
            <p className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              零第三方依赖，安装后直接调用 <code className="font-mono-num text-fg">playSound(&quot;tap&quot;)</code> 即可合成。
            </p>
          </div>
          <a
            href="/r/sound.json"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono-num text-[11px] hover:underline"
            style={{ color: "var(--accent)" }}
          >
            <span>/r/sound.json</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpringTabs
            layoutId="sounds-cli-pm"
            ariaLabel="包管理器"
            size="sm"
            options={PM_OPTIONS}
            value={pm}
            onChange={setPm}
          />
          <SpringTabs
            layoutId="sounds-cli-mode"
            ariaLabel="安装方式"
            size="sm"
            options={CLI_MODE_OPTIONS}
            value={cliMode}
            onChange={setCliMode}
          />
        </div>

        <div className="inset-well p-3.5 flex items-center justify-between gap-3">
          <code className="font-mono-num text-xs overflow-x-auto no-scrollbar">{cliCmd}</code>
          <CopyButton text={cliCmd} label="复制" toastMessage="已复制音效引擎安装命令" />
        </div>
      </section>

      {/* 6 Components Integrating Web Audio Sound Feedback */}
      <section className="space-y-3">
        <div className="font-mono-num text-[11px] tracking-wider" style={{ color: "var(--fg-muted)" }}>
          集成音效反馈的组件 ({soundItems.length})
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-4 auto-rows-[288px]">
          {soundItems.map((item, idx) => {
            const secMeta = SECTION_META[item.section];
            return (
              <article
                key={`${item.section}-${item.slug}`}
                onMouseEnter={() => preloadPreview(item.section, item.slug)}
                className="specimen-panel lift flex flex-col"
              >
                <LazyStage
                  eager={idx < 4}
                  className="inset-well flex-1 flex items-center justify-center p-3 overflow-hidden"
                  style={{ color: "var(--fg-primary)" }}
                >
                  <CatalogPreview
                    section={item.section}
                    slug={item.slug}
                    compact
                    forcedTheme={theme}
                  />
                </LazyStage>

                <Link
                  href={`/components/${item.section}/${item.slug}`}
                  onFocus={() => preloadPreview(item.section, item.slug)}
                  className="tactile-ghost mt-1.5 px-2.5 py-2 min-h-[length:var(--site-list-row)] rounded-[10px] flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold truncate">{item.name}</h3>
                      {item.tier === "pro" ? (
                        <ProBadge />
                      ) : (
                        <span className="font-mono-num text-[10px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                          {item.code}
                        </span>
                      )}
                      <span className="text-[10px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                        {secMeta.label}
                      </span>
                    </div>
                    <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--fg-secondary)" }}>
                      {item.summary}
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
