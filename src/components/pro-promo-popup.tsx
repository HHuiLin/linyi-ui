"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { EASE_EXIT } from "@/lib/motion";
import { normalizePathname } from "@/lib/pathname";
import { playSound } from "@/lib/sound";

const STORAGE_SNOOZE_KEY = "linyi-pro-popup-until";
const SESSION_PAGES_KEY = "linyi-pages-seen";
const SNOOZE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function ProPromoPopup({ proUnlocked }: { proUnlocked: boolean }) {
  const rawPathname = usePathname();
  const pathname = normalizePathname(rawPathname);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const triggeredRef = useRef(false);

  const isSnoozed = () => {
    try {
      const until = Number(localStorage.getItem(STORAGE_SNOOZE_KEY) ?? "0");
      return until > Date.now();
    } catch {
      return false;
    }
  };

  const dismiss = () => {
    playSound("tap", { volume: 0.65 });
    setOpen(false);
    triggeredRef.current = true;
    try {
      localStorage.setItem(STORAGE_SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    } catch {
      // ignore
    }
  };

  // Trigger A: Route exploration (after visiting 3+ pages, delay 8s — matches beUI)
  useEffect(() => {
    if (proUnlocked || triggeredRef.current || pathname === "/pro" || pathname === "/pricing") {
      return;
    }
    if (isSnoozed()) return;

    let pagesSeen = 1;
    try {
      pagesSeen = Number(sessionStorage.getItem(SESSION_PAGES_KEY) ?? "0") + 1;
      sessionStorage.setItem(SESSION_PAGES_KEY, String(pagesSeen));
    } catch {
      // ignore
    }

    if (pagesSeen >= 3) {
      const timer = setTimeout(() => {
        if (!triggeredRef.current && !isSnoozed()) {
          triggeredRef.current = true;
          setOpen(true);
        }
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [pathname, proUnlocked]);

  // Trigger B: Deep scroll to footer / bottom area (>= 78% depth, delay 1.1s)
  useEffect(() => {
    if (proUnlocked || triggeredRef.current || pathname === "/pro" || pathname === "/pricing") {
      return;
    }
    if (isSnoozed()) return;

    let scrollDelayTimer: ReturnType<typeof setTimeout> | null = null;

    const checkScroll = () => {
      if (triggeredRef.current) return;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight <= window.innerHeight * 1.25) return;
      const depth = (window.scrollY + window.innerHeight) / docHeight;
      if (depth >= 0.78 && !scrollDelayTimer) {
        scrollDelayTimer = setTimeout(() => {
          if (!triggeredRef.current && !isSnoozed()) {
            triggeredRef.current = true;
            setOpen(true);
          }
        }, 1100);
      }
    };

    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      if (scrollDelayTimer) clearTimeout(scrollDelayTimer);
    };
  }, [pathname, proUnlocked]);

  // Auto-hide if user navigates directly to /pro or /pricing or unlocks Pro
  useEffect(() => {
    if (proUnlocked || pathname === "/pro" || pathname === "/pricing") {
      setOpen(false);
    }
  }, [proUnlocked, pathname]);

  const proCount = CATALOG_ITEMS.filter((i) => i.tier === "pro").length;
  const orientalCount = getItemsBySection("oriental").length;

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="pro-popup-title"
          aria-describedby="pro-popup-body"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
          }}
          exit={{ opacity: 0, y: 12, scale: 0.98, transition: EASE_EXIT }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[var(--z-header)] rounded-2xl p-2 sm:inset-x-auto sm:right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[max(1rem,env(safe-area-inset-bottom))] sm:w-[22rem]"
          style={{
            background: "var(--bg-surface)",
            color: "var(--fg-primary)",
            border: "1px solid var(--line-strong)",
            boxShadow: "var(--elevation-dialog)",
          }}
        >
          {/* Top Fanned Preview Collage */}
          <div
            className="relative h-36 w-full overflow-hidden rounded-xl"
            style={{
              background:
                "linear-gradient(180deg, var(--bg-well) 0%, color-mix(in oklab, var(--bg-surface) 92%, var(--fg-primary) 4%) 100%)",
              border: "1px solid var(--line-subtle)",
            }}
          >
            {/* Top-left badges */}
            <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
              <span
                className="inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium backdrop-blur-sm"
                style={{
                  background: "color-mix(in oklab, var(--bg-surface) 88%, transparent)",
                  border: "1px solid var(--line-subtle)",
                  color: "var(--fg-primary)",
                }}
              >
                Linyi Pro
              </span>
              <span
                className="inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium"
                style={{
                  background: "var(--bg-inverse)",
                  color: "var(--fg-inverse)",
                }}
              >
                一次买断
              </span>
            </div>

            {/* Top-right close button */}
            <button
              type="button"
              onClick={dismiss}
              aria-label="关闭弹窗"
              className="absolute top-2.5 right-2.5 z-20 grid h-7 w-7 place-items-center rounded-full cursor-pointer backdrop-blur-sm transition-colors hover:text-[var(--fg-primary)]"
              style={{
                background: "color-mix(in oklab, var(--bg-surface) 88%, transparent)",
                border: "1px solid var(--line-subtle)",
                color: "var(--fg-muted)",
              }}
            >
              <X className="h-3.5 w-3.5" />
            </button>

            {/* 3 Fanned Miniature Block Cards */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-full items-end justify-center pt-9">
              {/* Left fanned card: Oriental Palette */}
              <motion.div
                initial={{ opacity: 0, y: 18, x: "-42%", rotate: -6 }}
                animate={{
                  opacity: 1,
                  y: hovered ? 4 : 8,
                  x: hovered ? "-54%" : "-46%",
                  rotate: hovered ? -10 : -8,
                }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 w-36 rounded-t-lg p-2.5 shadow-md"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-strong)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="h-1.5 w-10 rounded-full bg-[var(--fg-primary)]/20" />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--accent)" }} />
                </div>
                <div className="mt-2 text-[9px] font-semibold leading-tight">东方雅集材质</div>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  <span className="h-6 rounded bg-well" />
                  <span className="h-6 rounded bg-accent-soft" />
                  <span className="h-6 rounded bg-success-soft" />
                </div>
              </motion.div>

              {/* Right fanned card: AI Agent Blocks */}
              <motion.div
                initial={{ opacity: 0, y: 18, x: "42%", rotate: 6 }}
                animate={{
                  opacity: 1,
                  y: hovered ? 4 : 8,
                  x: hovered ? "54%" : "46%",
                  rotate: hovered ? 10 : 8,
                }}
                transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 w-36 rounded-t-lg p-2.5 shadow-md"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-strong)",
                }}
              >
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--status-success)" }} />
                  <span className="h-1.5 w-12 rounded-full bg-[var(--fg-primary)]/20" />
                </div>
                <div className="mt-2 text-[9px] font-semibold leading-tight">AI 代理工作流</div>
                <div className="mt-1.5 space-y-1">
                  <div className="h-2.5 w-full rounded bg-[var(--bg-well)]" />
                  <div className="h-2.5 w-4/5 rounded bg-[var(--bg-well)]" />
                </div>
              </motion.div>

              {/* Center hero card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: hovered ? -4 : 2,
                }}
                transition={{ duration: 0.48, delay: 0.13, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-44 rounded-t-xl p-3 shadow-lg"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-strong)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[8px] uppercase tracking-wider" style={{ color: "var(--fg-muted)" }}>
                    LINYI PRO
                  </span>
                  <span
                    className="rounded-full px-1.5 py-0.5 font-mono-num text-[8px]"
                    style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    {proCount}
                  </span>
                </div>
                <div className="mt-1.5 text-[10px] font-semibold tracking-tight leading-snug">
                  光学动效与东方器物合集
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className="inline-flex h-4 items-center rounded-full px-2 text-[8px] font-medium"
                    style={{ background: "var(--accent)", color: "var(--accent-fg)" }}
                  >
                    解锁全部
                  </span>
                  <span className="h-4 flex-1 rounded-full" style={{ background: "var(--bg-well)" }} />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Copy + Price + CTA */}
          <div className="px-2 pt-3 pb-1.5">
            <h3 id="pro-popup-title" className="text-[15px] font-semibold tracking-tight">
              Linyi Pro 完整版
            </h3>
            <p
              id="pro-popup-body"
              className="mt-1 text-xs leading-5"
              style={{ color: "var(--fg-secondary)" }}
            >
              包含全部 {proCount} 个 Pro 组件、{orientalCount} 个东方雅集器物与 {TEMPLATES.length} 套完整交互整站模板。
            </p>

            <div className="mt-3.5 flex items-end justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-1.5 font-mono-num">
                  <span className="text-lg font-semibold tracking-tight">¥699</span>
                  <span className="text-xs line-through" style={{ color: "var(--fg-muted)" }}>
                    ¥999
                  </span>
                  <span className="text-[11px]" style={{ color: "var(--fg-secondary)" }}>
                    买断
                  </span>
                </div>
                <div className="text-[11px]" style={{ color: "var(--fg-muted)" }}>
                  单套件 ¥399 起 · 永久更新
                </div>
              </div>

              <Link
                href="/pro"
                onClick={dismiss}
                className="pro-shine-btn ui-btn ui-btn-solid h-9 px-4 text-xs flex-shrink-0"
              >
                <span>获取 Pro</span>
              </Link>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
