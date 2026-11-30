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
  }
}
