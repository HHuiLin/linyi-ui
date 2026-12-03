"use client";

export const SOUND_EFFECT_NAMES = [
  "tap",
  "type",
  "keyup",
  "toggle",
  "stamp",
  "downloadStart",
  "success",
  "pop",
  "bell",
  "bubble",
  "wood",
  // 操作
  "press",
  "select",
  "open",
  "close",
  "expand",
  "collapse",
  "navigate",
  "swipe",
  "snap",
  "lift",
  "drop",
  "dock",
  // 结果
  "error",
  "warning",
  "confirm",
  "delete",
  "undo",
  // 通讯
  "send",
  "receive",
  "notify",
  "nudge",
  "connect",
  "disconnect",
  // 物件
  "shutter",
  "lock",
  "unlock",
  "timer",
  "tick",
  "coin",
  "heart",
  "star",
] as const;

export type SoundEffectName = (typeof SOUND_EFFECT_NAMES)[number];

export interface SoundOptions {
  /** Pitch multiplier (default 1) */
  pitch?: number;
  /** Volume multiplier 0..1 (default 1) */
  volume?: number;
  /** Directional toggle state for "toggle" sound */
  on?: boolean;
}

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let globalMuted = false;
let lastTickAt = 0;

/** 嘀嗒会被连续触发，两次之间至少隔这么久，超出的直接丢掉 */
const TICK_MIN_GAP_MS = 30;

export function setSoundMuted(muted: boolean) {
  globalMuted = muted;
}

export function isSoundMuted(): boolean {
  return globalMuted;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playNoiseBurst(
  ctx: AudioContext,
  now: number,
  duration: number,
  filterType: BiquadFilterType,
  freq: number,
  q: number,
  gainPeak: number
) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(now);
  src.stop(now + duration + 0.01);
}

function playTone(
  ctx: AudioContext,
  now: number,
  type: OscillatorType,
  startFreq: number,
  endFreq: number,
  duration: number,
  gainPeak: number
) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.015);
}

/**
 * Zero-asset Web Audio API procedural sound synthesis for tactile micro-interactions.
 */
export function playSound(name: SoundEffectName, options: SoundOptions = {}) {
  if (globalMuted) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  if (name === "tick") {
    const at = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (at - lastTickAt < TICK_MIN_GAP_MS) return;
    lastTickAt = at;
  }
  const ctx = getContext();
  if (!ctx) return;

  const pitch = options.pitch ?? 1;
  const vol = Math.min(1, Math.max(0, options.volume ?? 1));
  const now = ctx.currentTime;

  switch (name) {
    case "tap": {
      playNoiseBurst(ctx, now, 0.022, "bandpass", 2100 * pitch, 2.2, 0.09 * vol);
      playTone(ctx, now, "sine", 540 * pitch, 240 * pitch, 0.028, 0.06 * vol);
      break;
    }
    case "type": {
      // Tactile mechanical keycap thock + crisp top click
      playNoiseBurst(ctx, now, 0.026, "bandpass", 2600 * pitch, 1.8, 0.13 * vol);
      playTone(ctx, now, "triangle", 220 * pitch, 95 * pitch, 0.055, 0.14 * vol);
      playTone(ctx, now, "sine", 980 * pitch, 420 * pitch, 0.018, 0.045 * vol);
      break;
    }
    case "keyup": {
      playNoiseBurst(ctx, now, 0.016, "highpass", 2900 * pitch, 1.4, 0.045 * vol);
      playTone(ctx, now, "sine", 760 * pitch, 480 * pitch, 0.018, 0.025 * vol);
      break;
    }
    case "toggle": {
      const isOn = options.on !== false;
      const base = isOn ? 620 : 440;
      const end = isOn ? 880 : 300;
      playNoiseBurst(ctx, now, 0.018, "bandpass", (isOn ? 2800 : 1900) * pitch, 2.5, 0.07 * vol);
      playTone(ctx, now, "sine", base * pitch, end * pitch, 0.042, 0.07 * vol);
      break;
    }
    case "stamp": {
      // Resonant wooden seal thud on thick Xuan paper
      playTone(ctx, now, "sine", 155 * pitch, 58 * pitch, 0.11, 0.22 * vol);
      playNoiseBurst(ctx, now, 0.045, "lowpass", 720 * pitch, 1.1, 0.15 * vol);
      break;
    }
    case "downloadStart": {
      playNoiseBurst(ctx, now, 0.02, "bandpass", 2400 * pitch, 2.0, 0.08 * vol);
      playTone(ctx, now, "sine", 480 * pitch, 640 * pitch, 0.048, 0.07 * vol);
      break;
    }
    case "success": {
      // Warm two-note glass chime (C6 -> E6) with soft harmonic shimmer
      playTone(ctx, now, "sine", 1046.5 * pitch, 1046.5 * pitch, 0.19, 0.085 * vol);
      playTone(ctx, now, "triangle", 2093 * pitch, 2093 * pitch, 0.11, 0.022 * vol);
      playTone(ctx, now + 0.075, "sine", 1318.5 * pitch, 1318.5 * pitch, 0.28, 0.095 * vol);
      playTone(ctx, now + 0.075, "triangle", 2637 * pitch, 2637 * pitch, 0.16, 0.024 * vol);
      break;
    }
    case "pop": {
      playTone(ctx, now, "sine", 340 * pitch, 780 * pitch, 0.055, 0.085 * vol);
      break;
    }
    case "bell": {
      // Crystalline metallic bell with inharmonic partials
      playTone(ctx, now, "sine", 1174.66 * pitch, 1174.66 * pitch, 0.58, 0.1 * vol);
      playTone(ctx, now, "sine", 2349.32 * pitch, 2349.32 * pitch, 0.36, 0.042 * vol);
      playTone(ctx, now, "sine", 3135.96 * pitch, 3135.96 * pitch, 0.22, 0.022 * vol);
      playNoiseBurst(ctx, now, 0.012, "highpass", 4200 * pitch, 1.5, 0.04 * vol);
      break;
    }
    case "bubble": {
      // Smooth upward resonant pitch-sweep water droplet
      playTone(ctx, now, "sine", 310 * pitch, 920 * pitch, 0.085, 0.11 * vol);
      playTone(ctx, now + 0.02, "triangle", 620 * pitch, 1280 * pitch, 0.05, 0.03 * vol);
      break;
    }
    case "wood": {
      // Hollow resonant wooden block / bamboo clack
      playTone(ctx, now, "triangle", 680 * pitch, 490 * pitch, 0.075, 0.14 * vol);
      playTone(ctx, now, "sine", 1360 * pitch, 1020 * pitch, 0.042, 0.055 * vol);
      playNoiseBurst(ctx, now, 0.018, "bandpass", 1500 * pitch, 2.4, 0.09 * vol);
      break;
    }
    // ---------- 操作：都不超过 80ms ----------
    case "press": {
      playNoiseBurst(ctx, now, 0.03, "lowpass", 900 * pitch, 1.2, 0.12 * vol);
      playTone(ctx, now, "triangle", 260 * pitch, 140 * pitch, 0.05, 0.12 * vol);
      break;
    }
    case "select": {
      playTone(ctx, now, "sine", 880 * pitch, 820 * pitch, 0.035, 0.07 * vol);
      break;
    }
    case "open": {
      playNoiseBurst(ctx, now, 0.05, "bandpass", 1400 * pitch, 1.6, 0.05 * vol);
      playNoiseBurst(ctx, now + 0.018, 0.04, "bandpass", 2600 * pitch, 1.6, 0.04 * vol);
      playTone(ctx, now, "sine", 420 * pitch, 720 * pitch, 0.06, 0.07 * vol);
      break;
    }
    case "close": {
      playNoiseBurst(ctx, now, 0.04, "bandpass", 2400 * pitch, 1.6, 0.04 * vol);
      playNoiseBurst(ctx, now + 0.018, 0.04, "bandpass", 1200 * pitch, 1.6, 0.05 * vol);
      playTone(ctx, now, "sine", 680 * pitch, 380 * pitch, 0.06, 0.07 * vol);
      break;
    }
    case "expand": {
      playTone(ctx, now, "sine", 660 * pitch, 660 * pitch, 0.03, 0.06 * vol);
      playTone(ctx, now + 0.035, "sine", 831 * pitch, 831 * pitch, 0.035, 0.06 * vol);
      break;
    }
    case "collapse": {
      playTone(ctx, now, "sine", 831 * pitch, 831 * pitch, 0.03, 0.06 * vol);
      playTone(ctx, now + 0.035, "sine", 660 * pitch, 660 * pitch, 0.035, 0.06 * vol);
      break;
    }
    case "navigate": {
      playNoiseBurst(ctx, now, 0.025, "bandpass", 1800 * pitch, 2.0, 0.06 * vol);
      playTone(ctx, now, "sine", 560 * pitch, 620 * pitch, 0.045, 0.06 * vol);
      break;
    }
    case "swipe": {
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(900 * pitch, now);
      filter.frequency.exponentialRampToValueAtTime(5200 * pitch, now + 0.07);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07 * vol + 0.0002, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.09);
      break;
    }
    case "snap": {
      playNoiseBurst(ctx, now, 0.008, "highpass", 4800 * pitch, 1.2, 0.09 * vol);
      playTone(ctx, now + 0.004, "sine", 180 * pitch, 120 * pitch, 0.035, 0.1 * vol);
      break;
    }
    case "lift": {
      playTone(ctx, now, "sine", 360 * pitch, 520 * pitch, 0.06, 0.07 * vol);
      playNoiseBurst(ctx, now, 0.02, "bandpass", 2200 * pitch, 1.8, 0.035 * vol);
      break;
    }
    case "drop": {
      playTone(ctx, now, "triangle", 210 * pitch, 110 * pitch, 0.07, 0.13 * vol);
      playNoiseBurst(ctx, now, 0.035, "lowpass", 800 * pitch, 1.0, 0.09 * vol);
      break;
    }
    case "dock": {
      playTone(ctx, now, "triangle", 240 * pitch, 180 * pitch, 0.045, 0.11 * vol);
      playTone(ctx, now + 0.045, "triangle", 200 * pitch, 160 * pitch, 0.03, 0.06 * vol);
      break;
    }

    // ---------- 结果：都不超过 400ms ----------
    case "error": {
      playTone(ctx, now, "square", 330 * pitch, 300 * pitch, 0.11, 0.035 * vol);
      playTone(ctx, now + 0.12, "square", 247 * pitch, 220 * pitch, 0.16, 0.035 * vol);
      break;
    }
    case "warning": {
      playTone(ctx, now, "triangle", 740 * pitch, 740 * pitch, 0.08, 0.08 * vol);
      playTone(ctx, now + 0.11, "triangle", 740 * pitch, 740 * pitch, 0.08, 0.08 * vol);
      break;
    }
    case "confirm": {
      playTone(ctx, now, "sine", 784 * pitch, 784 * pitch, 0.22, 0.07 * vol);
      playTone(ctx, now, "sine", 1175 * pitch, 1175 * pitch, 0.2, 0.05 * vol);
      break;
    }
    case "delete": {
      playNoiseBurst(ctx, now, 0.07, "bandpass", 1600 * pitch, 0.9, 0.08 * vol);
      playNoiseBurst(ctx, now + 0.04, 0.06, "bandpass", 900 * pitch, 0.9, 0.06 * vol);
      playTone(ctx, now, "sine", 520 * pitch, 160 * pitch, 0.18, 0.07 * vol);
      break;
    }
    case "undo": {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(640 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(440 * pitch, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(700 * pitch, now + 0.16);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07 * vol + 0.0002, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      break;
    }

    // ---------- 通讯：都不超过 400ms ----------
    case "send": {
      playTone(ctx, now, "sine", 520 * pitch, 1240 * pitch, 0.12, 0.08 * vol);
      playNoiseBurst(ctx, now + 0.02, 0.09, "highpass", 3200 * pitch, 0.8, 0.035 * vol);
      break;
    }
    case "receive": {
      playTone(ctx, now, "sine", 988 * pitch, 988 * pitch, 0.12, 0.07 * vol);
      playTone(ctx, now + 0.09, "sine", 740 * pitch, 740 * pitch, 0.2, 0.07 * vol);
      break;
    }
    case "notify": {
      playTone(ctx, now, "sine", 1318.5 * pitch, 1318.5 * pitch, 0.09, 0.075 * vol);
      playTone(ctx, now, "triangle", 2637 * pitch, 2637 * pitch, 0.05, 0.015 * vol);
      playTone(ctx, now + 0.08, "sine", 1760 * pitch, 1760 * pitch, 0.2, 0.08 * vol);
      break;
    }
    case "nudge": {
      [0, 0.09, 0.18].forEach((offset, i) => {
        const level = 1 - i * 0.3;
        playTone(ctx, now + offset, "triangle", 700 * pitch, 520 * pitch, 0.05, 0.09 * vol * level);
        playNoiseBurst(ctx, now + offset, 0.014, "bandpass", 1500 * pitch, 2.4, 0.05 * vol * level);
      });
      break;
    }
    case "connect": {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        playTone(ctx, now + i * 0.07, "sine", freq * pitch, freq * pitch, 0.1, 0.065 * vol);
      });
      break;
    }
    case "disconnect": {
      [783.99, 659.25, 523.25].forEach((freq, i) => {
        playTone(ctx, now + i * 0.07, "sine", freq * pitch, freq * pitch, 0.1, 0.06 * vol);
      });
      playNoiseBurst(ctx, now + 0.14, 0.05, "lowpass", 900 * pitch, 1.0, 0.04 * vol);
      break;
    }

    // ---------- 物件：都不超过 600ms ----------
    case "shutter": {
      playNoiseBurst(ctx, now, 0.035, "highpass", 2600 * pitch, 0.9, 0.12 * vol);
      playTone(ctx, now, "triangle", 420 * pitch, 260 * pitch, 0.03, 0.06 * vol);
      playNoiseBurst(ctx, now + 0.075, 0.045, "highpass", 1900 * pitch, 0.9, 0.1 * vol);
      playTone(ctx, now + 0.075, "triangle", 360 * pitch, 220 * pitch, 0.035, 0.06 * vol);
      break;
    }
    case "lock": {
      playNoiseBurst(ctx, now, 0.01, "highpass", 5200 * pitch, 2.0, 0.08 * vol);
      playTone(ctx, now, "square", 1500 * pitch, 1500 * pitch, 0.012, 0.02 * vol);
      playTone(ctx, now + 0.03, "triangle", 300 * pitch, 160 * pitch, 0.07, 0.12 * vol);
      break;
    }
    case "unlock": {
      playNoiseBurst(ctx, now, 0.01, "highpass", 5200 * pitch, 2.0, 0.08 * vol);
      playTone(ctx, now, "square", 1500 * pitch, 1500 * pitch, 0.012, 0.02 * vol);
      playTone(ctx, now + 0.03, "triangle", 220 * pitch, 380 * pitch, 0.07, 0.11 * vol);
      break;
    }
    case "timer": {
      [0, 0.16].forEach((offset) => {
        playTone(ctx, now + offset, "sine", 1568 * pitch, 1568 * pitch, 0.06, 0.07 * vol);
        playTone(ctx, now + offset + 0.07, "sine", 1568 * pitch, 1568 * pitch, 0.06, 0.07 * vol);
      });
      break;
    }
    case "tick": {
      playNoiseBurst(ctx, now, 0.006, "highpass", 6200 * pitch, 1.4, 0.06 * vol);
      break;
    }
    case "coin": {
      playTone(ctx, now, "square", 988 * pitch, 988 * pitch, 0.07, 0.03 * vol);
      playTone(ctx, now + 0.07, "square", 1319 * pitch, 1319 * pitch, 0.32, 0.03 * vol);
      playTone(ctx, now + 0.07, "sine", 2638 * pitch, 2638 * pitch, 0.2, 0.02 * vol);
      break;
    }
    case "heart": {
      playTone(ctx, now, "sine", 420 * pitch, 840 * pitch, 0.09, 0.09 * vol);
      playTone(ctx, now + 0.03, "sine", 840 * pitch, 1260 * pitch, 0.07, 0.03 * vol);
      break;
    }
    case "star": {
      playTone(ctx, now, "sine", 1760 * pitch, 1760 * pitch, 0.22, 0.05 * vol);
      playTone(ctx, now, "triangle", 2637 * pitch, 2637 * pitch, 0.14, 0.02 * vol);
      playTone(ctx, now + 0.05, "sine", 2349 * pitch, 2349 * pitch, 0.26, 0.04 * vol);
      playTone(ctx, now + 0.1, "triangle", 3520 * pitch, 3520 * pitch, 0.12, 0.012 * vol);
      break;
    }
  }
}
