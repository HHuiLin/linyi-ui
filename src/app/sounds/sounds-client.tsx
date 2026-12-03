"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { SpecimenCard } from "@/components/previews/specimen-card";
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

type SoundGroup = "基础" | "操作" | "结果" | "通讯" | "物件";

interface SoundEntry {
  name: SoundEffectName;
  label: string;
  group: SoundGroup;
  usage: string;
  synth: string;
}

const SOUND_GROUPS: readonly SoundGroup[] = ["基础", "操作", "结果", "通讯", "物件"];

export const SOUND_CATALOG: readonly SoundEntry[] = [
  { name: "tap", label: "轻触", group: "基础", usage: "导航、胶囊与常规点击反馈", synth: "带通噪声 + 正弦下降" },
  { name: "type", label: "机械按键", group: "基础", usage: "键帽按下与打字反馈", synth: "三角低频 + 瞬态点击" },
  { name: "keyup", label: "回弹抬起", group: "基础", usage: "机械按键释放声", synth: "高通噪声 + 轻短正弦" },
  { name: "toggle", label: "拨动开关", group: "基础", usage: "开关与状态切换", synth: "双向升降频（支持 on/off）" },
  { name: "stamp", label: "落印", group: "基础", usage: "朱砂印鉴按压与厚纸盖章", synth: "低频共鸣 + 低通冲击" },
  { name: "downloadStart", label: "开始下载", group: "基础", usage: "任务启动与进度触发", synth: "上升短正弦 + 轻噪声" },
  { name: "success", label: "完成提示", group: "基础", usage: "下载完成、复制与保存成功", synth: "C6 → E6 双音泛音" },
  { name: "pop", label: "轻弹", group: "基础", usage: "气泡展开与卡片切出", synth: "快速上扫正弦" },
  { name: "bell", label: "清磬", group: "基础", usage: "东方器物击磬与清音提醒", synth: "非谐波金属泛音衰减" },
  { name: "bubble", label: "水泡", group: "基础", usage: "液态交互、点茶与悬浮波纹", synth: "共振上扫水滴声" },
  { name: "wood", label: "竹木", group: "基础", usage: "简册翻页、多宝格与器物轻叩", synth: "空腔三角波 + 窄带敲击" },
  { name: "press", label: "按下", group: "操作", usage: "主按钮、长按起手，比轻触更实", synth: "低通噪声冲击 + 三角波下滑" },
  { name: "select", label: "选中", group: "操作", usage: "列表、菜单、单选里选中一项", synth: "单个短正弦" },
  { name: "open", label: "打开", group: "操作", usage: "弹窗、抽屉、面板打开", synth: "噪声由暗到亮 + 正弦上扫" },
  { name: "close", label: "关闭", group: "操作", usage: "弹窗、抽屉、面板关闭", synth: "噪声收暗 + 正弦下扫" },
  { name: "expand", label: "展开", group: "操作", usage: "折叠面板、树节点展开", synth: "两个短正弦，后一个高三度" },
  { name: "collapse", label: "收起", group: "操作", usage: "折叠面板、树节点收起", synth: "两个短正弦，后一个低三度" },
  { name: "navigate", label: "导航", group: "操作", usage: "切页、切标签、翻到下一屏", synth: "带通噪声 + 短正弦横移" },
  { name: "swipe", label: "滑动", group: "操作", usage: "卡片划走、列表左滑", synth: "高通噪声快速扫频" },
  { name: "snap", label: "吸附", group: "操作", usage: "拖到位置吸附、档位卡住", synth: "高频点击 + 低频轻顿" },
  { name: "lift", label: "拿起", group: "操作", usage: "拖拽开始、拿起卡片", synth: "正弦小幅上扫 + 轻噪声" },
  { name: "drop", label: "放下", group: "操作", usage: "拖拽结束、放进目标", synth: "三角波落点 + 低通噪声" },
  { name: "dock", label: "停靠", group: "操作", usage: "浮窗停靠到边、面板贴边", synth: "两段低频，后一段更轻" },
  { name: "error", label: "失败", group: "结果", usage: "提交失败、操作被拒", synth: "两个下行方波，音量压低" },
  { name: "warning", label: "警告", group: "结果", usage: "需要注意、即将超限", synth: "同音高两下三角波" },
  { name: "confirm", label: "确认", group: "结果", usage: "确认对话框、批准操作", synth: "纯五度双音同起" },
  { name: "delete", label: "删除", group: "结果", usage: "删除成功、移入回收站", synth: "揉碎噪声 + 正弦下坠" },
  { name: "undo", label: "撤回", group: "结果", usage: "撤销、恢复上一步", synth: "正弦先下后上的回旋" },
  { name: "send", label: "发送", group: "通讯", usage: "消息、邮件、提交发出", synth: "正弦快速上扫 + 气流噪声" },
  { name: "receive", label: "接收", group: "通讯", usage: "收到消息、回复完成", synth: "两个柔和正弦由高到低" },
  { name: "notify", label: "通知", group: "通讯", usage: "界面通知、角标出现", synth: "明亮短双音，后一音高四度" },
  { name: "nudge", label: "提醒", group: "通讯", usage: "轻提醒、到点了但不紧急", synth: "三下逐渐减弱的木质轻敲" },
  { name: "connect", label: "连接", group: "通讯", usage: "联网、配对、接入成功", synth: "三个上行短音" },
  { name: "disconnect", label: "断开", group: "通讯", usage: "断网、断开配对", synth: "三个下行短音 + 轻噪声" },
  { name: "shutter", label: "快门", group: "物件", usage: "截图、拍照、生图完成", synth: "两段高通噪声模拟开合" },
  { name: "lock", label: "锁上", group: "物件", usage: "加锁、设为只读", synth: "金属短点击 + 低频落定" },
  { name: "unlock", label: "解锁", group: "物件", usage: "解锁、恢复编辑", synth: "金属短点击 + 上扬尾音" },
  { name: "timer", label: "计时", group: "物件", usage: "计时结束、倒数到零", synth: "两组短正弦双响" },
  { name: "tick", label: "嘀嗒", group: "物件", usage: "倒计时每秒、滚轮档位", synth: "极短高通噪声点，限流 30ms" },
  { name: "coin", label: "硬币", group: "物件", usage: "积分到账、付款成功、领取奖励", synth: "两个上行方波泛音" },
  { name: "heart", label: "点赞", group: "物件", usage: "点赞、喜欢", synth: "柔和正弦上扫 + 水滴感" },
  { name: "star", label: "星标", group: "物件", usage: "星标、收藏、评分点亮", synth: "高频正弦 + 三角泛音闪烁" },
];

/** 快捷键：已有的 11 个用 1–0 和 -，其余按目录顺序分字母，分不到的不给 */
const KEY_ROW = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", ..."abcdefghijklmnopqrstuvwxyz"];
const KEY_HINTS: Partial<Record<SoundEffectName, string>> = Object.fromEntries(
  SOUND_CATALOG.slice(0, KEY_ROW.length).map((entry, i) => [entry.name, KEY_ROW[i]])
);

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
      const key = e.key.toLowerCase();
      const match = SOUND_CATALOG.find((s) => KEY_HINTS[s.name] === key);
      if (match) {
        e.preventDefault();
        triggerSound(match.name);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen, triggerSound]);

  // 方向键在试听卡片之间移动焦点，回车或空格试听
  const onBoardKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-sound-card]"));
    const index = cards.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    const top = cards[index].offsetTop;
    const columns = Math.max(1, cards.filter((c) => c.parentElement === cards[index].parentElement && c.offsetTop === top).length);
    let next = index;
    if (event.key === "ArrowRight") next = index + 1;
    else if (event.key === "ArrowLeft") next = index - 1;
    else if (event.key === "ArrowDown") next = index + columns;
    else if (event.key === "ArrowUp") next = index - columns;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = cards.length - 1;
    cards[Math.min(cards.length - 1, Math.max(0, next))]?.focus();
  };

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
          Web Audio API · {SOUND_CATALOG.length} 种实时合成音
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">交互音效</h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
              点击按键，或按键盘 1–9、0、- 试听。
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

      {/* 合成音试听板，按用途分组 */}
      <section className="space-y-3" aria-label={`${SOUND_CATALOG.length} 种 Web Audio 实时合成音`}>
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

        <div className="space-y-5" onKeyDown={onBoardKeyDown}>
          {SOUND_GROUPS.map((group) => (
            <div key={group} className="space-y-2.5">
              <h3 className="text-xs font-semibold" style={{ color: "var(--fg-secondary)" }}>
                {group}
                <span className="ml-1.5 font-mono-num font-normal" style={{ color: "var(--fg-muted)" }}>
                  {SOUND_CATALOG.filter((entry) => entry.group === group).length}
                </span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {SOUND_CATALOG.filter((entry) => entry.group === group).map((item) => {
            const pressed = activeSound === item.name;
            const count = playCount[item.name] ?? 0;
            return (
              <motion.button
                key={item.name}
                type="button"
                data-sound-card=""
                aria-keyshortcuts={KEY_HINTS[item.name]?.toUpperCase()}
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
                    aria-hidden={KEY_HINTS[item.name] ? undefined : true}
                    className="font-mono-num text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      background: "var(--bg-well)",
                      border: "1px solid var(--line-subtle)",
                      color: "var(--fg-muted)",
                    }}
                  >
                    {(KEY_HINTS[item.name] ?? "·").toUpperCase()}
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
            </div>
          ))}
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
          {soundItems.map((item, idx) => (
            <SpecimenCard
              key={`${item.section}-${item.slug}`}
              section={item.section}
              slug={item.slug}
              name={item.name}
              code={item.code}
              tier={item.tier}
              summary={item.summary}
              sectionLabel={SECTION_META[item.section].label}
              eager={idx < 4}
              forcedTheme={theme}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
