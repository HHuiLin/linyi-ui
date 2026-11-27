"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "motion/react";
import { SPRING_KEYCAP } from "@/lib/motion";
import { playSound } from "@/lib/sound";

const KEYS = [
  { id: "k0", char: "l", display: "L", pitch: 0.9 },
  { id: "k1", char: "i", display: "i", pitch: 0.98 },
  { id: "k2", char: "n", display: "n", pitch: 1.04 },
  { id: "k3", char: "y", display: "y", pitch: 1.1 },
  { id: "k4", char: "i", display: "i", pitch: 1.16 },
] as const;

export function FooterKeycaps() {
  const [pressedIds, setPressedIds] = useState<Record<string, boolean>>({});
  const [litCount, setLitCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waveTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const triggerWave = useCallback(() => {
    waveTimersRef.current.forEach(clearTimeout);
    waveTimersRef.current = [];
    KEYS.forEach((k, idx) => {
      const downTimer = setTimeout(() => {
        setPressedIds((prev) => ({ ...prev, [k.id]: true }));
        playSound("type", { pitch: k.pitch, volume: 0.72 });
        const upTimer = setTimeout(() => {
          setPressedIds((prev) => ({ ...prev, [k.id]: false }));
        }, 95);
        waveTimersRef.current.push(upTimer);
      }, idx * 70);
      waveTimersRef.current.push(downTimer);
    });
  }, []);

  const pulseKey = useCallback((id: string, pitch: number) => {
    playSound("type", { pitch });
    setPressedIds((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setPressedIds((prev) => ({ ...prev, [id]: false }));
      playSound("keyup", { pitch: pitch * 1.18, volume: 0.35 });
    }, 120);
  }, []);

  const advanceSequence = useCallback(
    (char: string) => {
      setLitCount((prev) => {
        const expected = KEYS[prev]?.char;
        if (char === expected) {
          const next = prev + 1;
          if (next === KEYS.length) {
            setCompleted(true);
            setTimeout(() => {
              playSound("success", { volume: 0.8 });
              triggerWave();
            }, 90);
            if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
            resetTimerRef.current = setTimeout(() => {
              setLitCount(0);
              setCompleted(false);
            }, 1400);
            return KEYS.length;
          }
          return next;
        }
        return char === KEYS[0].char ? 1 : 0;
      });
    },
    [triggerWave]
  );

  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (isEditable(e.target)) return;
      const lower = e.key.toLowerCase();
      const match =
        KEYS.find((k, idx) => k.char === lower && idx === litCount) ??
        KEYS.find((k) => k.char === lower);
      if (!match) return;

      playSound("type", { pitch: match.pitch });
      setPressedIds((prev) => ({ ...prev, [match.id]: true }));
      advanceSequence(lower);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const lower = e.key.toLowerCase();
      const matches = KEYS.filter((k) => k.char === lower);
      if (!matches.length) return;
      playSound("keyup", { pitch: matches[0].pitch * 1.18, volume: 0.35 });
      setPressedIds((prev) => {
        const next = { ...prev };
        for (const m of matches) next[m.id] = false;
        return next;
      });
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      waveTimersRef.current.forEach(clearTimeout);
    };
  }, [advanceSequence, litCount]);

  return (
    <div className="pt-8 space-y-3">
      <div
        className="flex items-center justify-between text-[11px] font-mono-num"
        style={{ color: "var(--fg-muted)" }}
      >
        <span>按下按键，或键入 l i n y i</span>
        {completed && <span style={{ color: "var(--accent)" }}>Linyi UI</span>}
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3.5">
        {KEYS.map((keyItem, idx) => {
          const isPressed = Boolean(pressedIds[keyItem.id]);
          const isLit = idx < litCount;

          return (
            <div key={keyItem.id} className="linyi-keycap-well">
              <motion.button
                type="button"
                aria-label={`按键 ${keyItem.display}`}
                data-pressed={isPressed ? "true" : undefined}
                data-lit={isLit ? "true" : undefined}
                animate={{ y: isPressed ? 6 : 0 }}
                transition={SPRING_KEYCAP}
                onPointerDown={() => {
                  pulseKey(keyItem.id, keyItem.pitch);
                  advanceSequence(keyItem.char);
                }}
                className="linyi-keycap"
              >
                <span className="text-[clamp(1.75rem,5.2vw,4.5rem)] font-medium tracking-tight leading-none select-none">
                  {keyItem.display}
                </span>
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
