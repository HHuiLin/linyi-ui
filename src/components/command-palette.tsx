"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Search, ArrowRight, Sun, Moon } from "lucide-react";
import { CATALOG_ITEMS, CHART_COLLECTION, SECTION_META, SOUND_COLLECTION, type CatalogSection } from "@/data/catalog";
import { SOUND_EFFECT_NAMES } from "@/lib/sound";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { SPRING_SNAPPY } from "@/lib/motion";
import { ProBadge } from "./ui/pro-badge";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { useApp } from "./app-provider";
import { useInstantNav } from "@/components/site-path";

type PaletteAction =
  | { kind: "item"; id: string; href: string; code: string; name: string; section: string; pro: boolean }
  | { kind: "page"; id: string; href: string; code: string; name: string; section: string; pro?: boolean; keywords?: string }
  | { kind: "theme"; id: string; name: string };

const SECTION_ORDER: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

const QUICK_PAGES: {
  id: string;
  href: string;
  code: string;
  name: string;
  section: string;
  pro?: boolean;
  keywords: string;
}[] = [
  {
    id: "page-all-components",
    href: "/components",
    code: "ALL",
    name: `全部组件（${CATALOG_ITEMS.length} 个）`,
    section: "目录",
    keywords: "all components 全部 组件 总览 目录",
  },
  ...SECTION_ORDER.map((sec) => ({
    id: `page-sec-${sec}`,
    href: sec === "blocks" ? "/blocks" : SECTION_META[sec].href,
    code: sec.toUpperCase().slice(0, 3),
    name: sec === "blocks" ? "区块与整页" : SECTION_META[sec].label,
    section: "分区",
    keywords:
      sec === "blocks"
        ? "blocks 区块 整页 全宽 业务区块 完整单页"
        : `${sec} ${SECTION_META[sec].label} ${SECTION_META[sec].title}`,
  })),
  {
    id: "page-charts",
    href: "/charts",
    code: "CHT",
    name: `${CHART_COLLECTION.label}（${CHART_COLLECTION.refs.length} 个）`,
    section: "专题",
    keywords: "charts 图表 柱状图 面积图 环形图 走势图 指标 可视化",
  },
  {
    id: "page-sounds",
    href: "/sounds",
    code: "SFX",
    name: `${SOUND_COLLECTION.label}（${SOUND_EFFECT_NAMES.length} 种）`,
    section: "专题",
    keywords: "sounds audio 音效 声音 音频 web audio 试听 键帽 落印",
  },
  {
    id: "page-templates",
    href: "/templates",
    code: "TPL",
    name: `模板（${TEMPLATES.length} 套）`,
    section: "页面",
    pro: true,
    keywords: "templates 模板 整站",
  },
  ...TEMPLATES.map((tpl) => ({
    id: `page-template-${tpl.slug}`,
    href: `/templates/${tpl.slug}`,
    code: tpl.code,
    name: tpl.name,
    section: "模板",
    pro: true,
    keywords: `${tpl.slug} ${tpl.name} ${tpl.summary} 模板`,
  })),
  {
    id: "page-full-pages",
    href: "/blocks#pages",
    code: "PGS",
    name: `完整单页（${PAGES.length} 套）`,
    section: "页面",
    pro: true,
    keywords: "pages 完整单页 着陆页 定价 认证 文档",
  },
  ...PAGES.map((page) => ({
    id: `page-full-${page.slug}`,
    href: `/pages/${page.slug}`,
    code: page.code,
    name: page.name,
    section: "完整单页",
    pro: true,
    keywords: `${page.slug} ${page.name} ${page.summary} 单页`,
  })),
  {
    id: "page-pro",
    href: "/pro",
    code: "PRO",
    name: "Linyi Pro 组件与模板",
    section: "页面",
    pro: true,
    keywords: "pro 专业版 预览",
  },
  {
    id: "page-pricing",
    href: "/pricing",
    code: "PRC",
    name: "定价与授权方案",
    section: "页面",
    pro: true,
    keywords: "pricing 定价 价格 授权 买断 席位 团队",
  },
  {
    id: "page-privacy",
    href: "/privacy",
    code: "PRV",
    name: "隐私政策",
    section: "页面",
    keywords: "privacy 隐私 数据 本地存储",
  },
  {
    id: "page-refunds",
    href: "/refunds",
    code: "RFD",
    name: "退款",
    section: "页面",
    keywords: "refund 退款 退费 激活码",
  },
];

export function CommandPalette() {
  const { cmdOpen, setCmdOpen, theme, toggleTheme } = useApp();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();
  const { open } = useInstantNav();

  const actions = useMemo<PaletteAction[]>(() => {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? CATALOG_ITEMS.slice(0, 10)
      : CATALOG_ITEMS.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.slug.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.summary.toLowerCase().includes(q) ||
            SECTION_META[s.section].label.toLowerCase().includes(q)
        );

    const list: PaletteAction[] = filtered.map((item) => ({
      kind: "item",
      id: `${item.section}-${item.slug}`,
      href: `/components/${item.section}/${item.slug}`,
      code: item.code,
      name: item.name,
      section: SECTION_META[item.section].label,
      pro: item.tier === "pro",
    }));

    const matchingPages: PaletteAction[] = QUICK_PAGES.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.href.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.section.toLowerCase().includes(q) ||
        p.keywords.toLowerCase().includes(q)
    ).map((p) => ({
      kind: "page" as const,
      ...p,
    }));

    list.push(...matchingPages);

    list.push({
      kind: "theme",
      id: "toggle-theme",
      name: `切换为${theme === "paper" ? "端砚深色" : "素宣浅色"}`,
    });

    return list;
  }, [query, theme]);

  const hasItemMatches = actions.some((a) => a.kind === "item" || a.kind === "page");
  const [seenOpen, setSeenOpen] = useState(cmdOpen);
  const [seenQuery, setSeenQuery] = useState(query);
  if (seenOpen !== cmdOpen) {
    setSeenOpen(cmdOpen);
    if (cmdOpen) {
      setSeenQuery("");
      setQuery("");
      setActiveIdx(0);
    }
  } else if (seenQuery !== query) {
    setSeenQuery(query);
    setActiveIdx(0);
  }
  const row = actions.length === 0 ? 0 : Math.min(activeIdx, actions.length - 1);

  useEffect(() => {
    if (!cmdOpen) return;
    const action = actions[row];
    if (action && "href" in action) preloadRoutePreviews(action.href);
  }, [actions, row, cmdOpen]);

  useEffect(() => {
    if (!cmdOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const canHover =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const timer = canHover
      ? window.setTimeout(() => inputRef.current?.focus(), 16)
      : undefined;
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [cmdOpen]);

  useEffect(() => {
    if (!cmdOpen) return;
    rowRefs.current[row]?.scrollIntoView({ block: "nearest" });
  }, [row, cmdOpen]);

  const execute = useCallback(
    (action: PaletteAction) => {
      setCmdOpen(false);
      if (action.kind === "item" || action.kind === "page") {
        if (!open(action.href)) router.push(action.href);
      } else {
        toggleTheme();
      }
    },
    [open, router, setCmdOpen, toggleTheme]
  );

  useEffect(() => {
    if (!cmdOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCmdOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => {
          const base = actions.length ? Math.min(i, actions.length - 1) : 0;
          return actions.length ? (base + 1) % actions.length : 0;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) => {
          const base = actions.length ? Math.min(i, actions.length - 1) : 0;
          return actions.length ? (base - 1 + actions.length) % actions.length : 0;
        });
      } else if (e.key === "Enter" && actions[row]) {
        e.preventDefault();
        execute(actions[row]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen, actions, row, execute, setCmdOpen]);

  return (
    <AnimatePresence>
      {cmdOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="全局命令搜索"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center pt-[12vh] px-4 backdrop-blur-sm"
          style={{ background: "rgba(14, 14, 13, 0.45)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCmdOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={SPRING_SNAPPY}
            className="w-full max-w-lg rounded-[20px] overflow-hidden"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--line-strong)",
              boxShadow: "0 24px 60px -20px rgba(0,0,0,0.4)",
            }}
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[var(--line-subtle)] focus-within:border-[var(--accent-border)] transition-colors">
              <Search className="w-4 h-4 opacity-50 flex-shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`搜索 ${CATALOG_ITEMS.length} 个组件、摘要、编号（如 E.04、图表、表格）...`}
                aria-label="搜索组件"
                aria-controls="cmd-results"
                className="flex-1 bg-transparent text-base sm:text-sm outline-none focus-visible:outline-none"
                style={{ color: "var(--fg-primary)" }}
              />
              <kbd className="font-mono-num text-[10px] opacity-50">ESC</kbd>
            </div>

            <div
              id="cmd-results"
              role="listbox"
              aria-label="搜索结果"
              className="p-2 max-h-[360px] overflow-y-auto no-scrollbar overscroll-contain space-y-0.5"
            >
              {query.trim() && !hasItemMatches && (
                <div className="px-3 py-4 text-center text-xs" style={{ color: "var(--fg-muted)" }}>
                  未找到与「{query.trim()}」匹配的组件或页面
                </div>
              )}
              {actions.map((action, idx) => {
                const selected = idx === row;
                return (
                  <button
                    key={action.id}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => execute(action)}
                    className="relative w-full flex items-center justify-between px-3 min-h-[38px] rounded-[10px] text-left text-xs cursor-pointer"
                  >
                    {selected && (
                      <motion.span
                        layoutId="cmd-active-row"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-[10px] pointer-events-none"
                        style={{ background: "var(--bg-well)" }}
                      />
                    )}

                    {action.kind === "item" || action.kind === "page" ? (
                      <>
                        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                          <span className="font-mono-num text-[10px] w-9 flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                            {action.code}
                          </span>
                          <span className="font-medium truncate">{action.name}</span>
                          <span className="text-[11px] flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                            {action.section}
                          </span>
                        </div>
                        <div className="relative z-10 flex items-center gap-2 flex-shrink-0">
                          {action.pro && <ProBadge />}
                          <ArrowRight className="w-3.5 h-3.5 opacity-45" aria-hidden="true" />
                        </div>
                      </>
                    ) : (
                      <span className="relative z-10 flex items-center gap-2.5">
                        {theme === "paper" ? (
                          <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{action.name}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="px-4 py-2 flex items-center justify-between font-mono-num text-[10px]"
              style={{
                borderTop: "1px solid var(--line-subtle)",
                color: "var(--fg-muted)",
              }}
            >
              <span>↑↓ 选择 · ↵ 打开</span>
              <span>/llms.txt</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
