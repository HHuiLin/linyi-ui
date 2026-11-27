"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { CatalogSection } from "@/data/catalog";
import { SPRING_SMOOTH } from "@/lib/motion";
import type { ThemeMode } from "./app-provider";
import { SpringTabs } from "./ui/spring-tabs";
import { CatalogPreview } from "./previews/catalog-preview";

interface StudioOverlayProps {
  open: boolean;
  onClose: () => void;
  section: CatalogSection;
  slug: string;
  title: string;
  values: Record<string, number | string | boolean>;
}

type AspectRatio = "16:9" | "3:4" | "9:16";

const RATIO_OPTIONS = [
  { id: "16:9" as AspectRatio, label: "16:9" },
  { id: "3:4" as AspectRatio, label: "3:4" },
  { id: "9:16" as AspectRatio, label: "9:16" },
] as const;

export function StudioOverlay({ open, onClose, section, slug, title, values }: StudioOverlayProps) {
  const [ratio, setRatio] = useState<AspectRatio>("16:9");
  const [surface, setSurface] = useState<ThemeMode>("paper");
  const [showGrid, setShowGrid] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const frameStyle: React.CSSProperties =
    ratio === "16:9"
      ? { width: "min(92vw, 760px)", aspectRatio: "16 / 9" }
      : ratio === "3:4"
      ? { height: "min(76vh, 680px)", maxWidth: "92vw", aspectRatio: "3 / 4" }
      : { height: "min(78vh, 720px)", maxWidth: "92vw", aspectRatio: "9 / 16" };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`演播态：${title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-xl"
          style={{ background: "rgba(12, 12, 11, 0.94)", color: "#F3F1EC" }}
        >
          <div className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 mb-4 text-xs">
            <span className="font-mono-num">{title}</span>

            <div className="flex flex-wrap items-center gap-2" data-theme="obsidian">
              <SpringTabs
                layoutId="studio-ratio-tabs"
                ariaLabel="录屏画幅比例"
                size="sm"
                options={RATIO_OPTIONS}
                value={ratio}
                onChange={setRatio}
              />

              <button
                type="button"
                onClick={() => setSurface((s) => (s === "paper" ? "obsidian" : "paper"))}
                className="lg-btn lg-clear px-3.5 min-h-[34px] text-xs"
              >
                <span>{surface === "paper" ? "素宣" : "端砚"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className="lg-btn lg-clear px-3.5 min-h-[34px] text-xs"
              >
                <span>{showGrid ? "隐藏网格" : "显示网格"}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="lg-btn lg-dark px-3.5 min-h-[34px] text-xs font-mono-num"
              >
                <span>退出 (P)</span>
              </button>
            </div>
          </div>

          <motion.div
            layout
            transition={SPRING_SMOOTH}
            data-theme={surface}
            className={`rounded-[24px] p-6 flex items-center justify-center relative overflow-hidden ${
              showGrid ? "arch-grid" : ""
            }`}
            style={{
              ...frameStyle,
              backgroundColor: "var(--bg-canvas)",
              color: "var(--fg-primary)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <CatalogPreview section={section} slug={slug} values={values} forcedTheme={surface} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
