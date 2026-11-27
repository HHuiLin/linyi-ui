"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { MotionConfig, AnimatePresence, motion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { playSound, setSoundMuted } from "@/lib/sound";
import { ProPromoPopup } from "./pro-promo-popup";

export type ThemeMode = "paper" | "obsidian";
export type ThemePreference = "paper" | "obsidian" | "system";
export type ThemePreset = "xuan" | "neutral";
export type DensityMode = "compact" | "default" | "comfortable";
export type ProLicenseTier = "none" | "ui" | "ai" | "oriental" | "bundle" | "team";

interface AppContextValue {
  theme: ThemeMode;
  themePref: ThemePreference;
  setThemePref: (next: ThemePreference) => void;
  toggleTheme: () => void;
  preset: ThemePreset;
  setPreset: (next: ThemePreset) => void;
  togglePreset: () => void;
  density: DensityMode;
  setDensity: (next: DensityMode) => void;
  proUnlocked: boolean;
  proTier: ProLicenseTier;
  licenseKey: string | null;
  unlockPro: (key: string) => { ok: boolean; tier?: ProLicenseTier; message: string };
  resetPro: () => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const TEAM_KEYS = new Set(["LINYI-TEAM-2026", "LINYI-STUDIO"]);
const UI_KEYS = new Set(["LINYI-UI-2026"]);
const AI_KEYS = new Set(["LINYI-AI-2026"]);
const ORIENTAL_KEYS = new Set(["LINYI-ORIENTAL-2026", "LINYI-XUAN-2026"]);
const BUNDLE_KEYS = new Set(["LINYI-PRO-2026", "PRO-2026"]);

function resolveTierFromKey(normalized: string): Exclude<ProLicenseTier, "none"> | null {
  if (TEAM_KEYS.has(normalized) || normalized.startsWith("LINYI-TEAM-")) return "team";
  if (UI_KEYS.has(normalized) || normalized.startsWith("LINYI-UI-")) return "ui";
  if (AI_KEYS.has(normalized) || normalized.startsWith("LINYI-AI-")) return "ai";
  if (ORIENTAL_KEYS.has(normalized) || normalized.startsWith("LINYI-ORIENTAL-")) return "oriental";
  if (BUNDLE_KEYS.has(normalized) || normalized.startsWith("LINYI-")) return "bundle";
  return null;
}

function resolveSystemTheme(): ThemeMode {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "paper";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "obsidian" : "paper";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [themePref, setThemePrefState] = useState<ThemePreference>("paper");
  const [theme, setTheme] = useState<ThemeMode>("paper");
  const [preset, setPresetState] = useState<ThemePreset>("xuan");
  const [density, setDensityState] = useState<DensityMode>("default");
  const [proUnlocked, setProUnlocked] = useState(false);
  const [proTier, setProTier] = useState<ProLicenseTier>("none");
  const [licenseKey, setLicenseKey] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setSoundMuted(!next);
      try {
        localStorage.setItem("linyi-sound", next ? "1" : "0");
      } catch {
        // ignore
      }
      if (next) {
        playSound("toggle", { on: true, volume: 0.85 });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const applyResolvedTheme = useCallback((pref: ThemePreference, animate = true) => {
    const resolved: ThemeMode = pref === "system" ? resolveSystemTheme() : pref;
    const run = () => {
      setThemePrefState(pref);
      setTheme(resolved);
      document.documentElement.dataset.theme = resolved;
      try {
        localStorage.setItem("linyi-theme-pref", pref);
      } catch {
        // ignore
      }
    };

    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate && !prefersReducedMotion && typeof doc.startViewTransition === "function") {
      try {
        doc.startViewTransition(run);
      } catch {
        run();
      }
    } else {
      run();
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("linyi-theme-pref");
      if (saved === "paper" || saved === "light") {
        applyResolvedTheme("paper", false);
      } else if (saved === "obsidian" || saved === "dark") {
        applyResolvedTheme("obsidian", false);
      } else if (saved === "system") {
        applyResolvedTheme("system", false);
      } else {
        applyResolvedTheme("paper", false);
      }
      const savedPreset = localStorage.getItem("linyi-theme-preset");
      const nextPreset: ThemePreset = savedPreset === "neutral" ? "neutral" : "xuan";
      setPresetState(nextPreset);
      document.documentElement.dataset.preset = nextPreset;
      const savedDensity = localStorage.getItem("linyi-density");
      const nextDensity: DensityMode =
        savedDensity === "compact" || savedDensity === "comfortable"
          ? savedDensity
          : "default";
      setDensityState(nextDensity);
      document.documentElement.dataset.density = nextDensity;
      const savedSound = localStorage.getItem("linyi-sound");
      if (savedSound === "0") {
        setSoundEnabled(false);
        setSoundMuted(true);
      } else {
        setSoundEnabled(true);
        setSoundMuted(false);
      }
      if (localStorage.getItem("linyi-pro") === "1") {
        setProUnlocked(true);
        const savedTier = localStorage.getItem("linyi-pro-tier") as ProLicenseTier | null;
        if (
          savedTier === "ui" ||
          savedTier === "ai" ||
          savedTier === "oriental" ||
          savedTier === "bundle" ||
          savedTier === "team"
        ) {
          setProTier(savedTier);
        } else {
          setProTier("bundle");
        }
        setLicenseKey(localStorage.getItem("linyi-pro-key"));
      }
    } catch {
      document.documentElement.dataset.theme = "paper";
    }
  }, [applyResolvedTheme]);

  useEffect(() => {
    if (themePref !== "system" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next = mq.matches ? "obsidian" : "paper";
      setTheme(next);
      document.documentElement.dataset.theme = next;
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, [themePref]);

  const setThemePref = useCallback(
    (next: ThemePreference) => {
      applyResolvedTheme(next, true);
    },
    [applyResolvedTheme]
  );

  const toggleTheme = useCallback(() => {
    applyResolvedTheme(theme === "paper" ? "obsidian" : "paper", true);
  }, [theme, applyResolvedTheme]);

  const setPreset = useCallback((next: ThemePreset) => {
    setPresetState(next);
    document.documentElement.dataset.preset = next;
    try {
      localStorage.setItem("linyi-theme-preset", next);
    } catch {
      // ignore
    }
  }, []);

  const togglePreset = useCallback(() => {
    setPreset(preset === "xuan" ? "neutral" : "xuan");
  }, [preset, setPreset]);

  const setDensity = useCallback((next: DensityMode) => {
    setDensityState(next);
    document.documentElement.dataset.density = next;
    try {
      localStorage.setItem("linyi-density", next);
    } catch {
      // ignore
    }
  }, []);

  const unlockPro = useCallback(
    (rawKey: string) => {
      const normalized = rawKey.trim().toUpperCase();
      if (!normalized) return { ok: false, message: "请输入激活码" };
      const tier = resolveTierFromKey(normalized);
      if (tier) {
        setProUnlocked(true);
        setProTier(tier);
        setLicenseKey(normalized);
        try {
          localStorage.setItem("linyi-pro", "1");
          localStorage.setItem("linyi-pro-tier", tier);
          localStorage.setItem("linyi-pro-key", normalized);
        } catch {
          // ignore
        }
        const tierLabel: Record<Exclude<ProLicenseTier, "none">, string> = {
          ui: "UI 与区块版",
          ai: "AI 代理套件",
          oriental: "东方雅集套件",
          bundle: "Pro 全量合集",
          team: "Team 团队授权",
        };
        const msg = `已解锁 ${tierLabel[tier]} 源码`;
        showToast(msg);
        return { ok: true, tier, message: msg };
      }
      return {
        ok: false,
        message: "激活码无效，请核对后重试",
      };
    },
    [showToast]
  );

  const resetPro = useCallback(() => {
    setProUnlocked(false);
    setProTier("none");
    setLicenseKey(null);
    try {
      localStorage.removeItem("linyi-pro");
      localStorage.removeItem("linyi-pro-tier");
      localStorage.removeItem("linyi-pro-key");
    } catch {
      // ignore
    }
    showToast("已重置为未解锁状态");
  }, [showToast]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const target = e.target as HTMLElement | null;
      const btn = target?.closest?.(".lg-btn:not(.lg-ivory):not(.lg-ink)") as HTMLElement | null;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      btn.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      btn.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };

    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      document.documentElement.dataset.scrolling = "true";
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        delete document.documentElement.dataset.scrolling;
      }, 850);
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          theme,
          themePref,
          setThemePref,
          toggleTheme,
          preset,
          setPreset,
          togglePreset,
          density,
          setDensity,
          proUnlocked,
          proTier,
          licenseKey,
          unlockPro,
          resetPro,
          cmdOpen,
          setCmdOpen,
          mobileNavOpen,
          setMobileNavOpen,
          toast,
          showToast,
          soundEnabled,
          toggleSound,
        }}
      >
        {children}
        <ProPromoPopup proUnlocked={proUnlocked} />
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[var(--z-toast)] px-4 py-2 rounded-full text-xs font-medium pointer-events-none whitespace-nowrap"
              style={{
                background: "var(--bg-inverse)",
                color: "var(--fg-inverse)",
                boxShadow: "0 12px 28px -8px rgba(0,0,0,0.35)",
              }}
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
