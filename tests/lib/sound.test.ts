import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** 假的 AudioContext：记下每个节点的结束时间，不真的发声 */
class FakeParam {
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
}

let nodes = 0;
let stops: number[] = [];

class FakeAudioContext {
  currentTime = 0;
  state = "running";
  sampleRate = 44100;
  destination = {};
  resume() {
    return Promise.resolve();
  }
  private node() {
    nodes += 1;
    return { connect() {} };
  }
  createOscillator() {
    return { ...this.node(), type: "sine", frequency: new FakeParam(), start() {}, stop: (t: number) => stops.push(t) };
  }
  createBufferSource() {
    return { ...this.node(), buffer: null, start() {}, stop: (t: number) => stops.push(t) };
  }
  createBiquadFilter() {
    return { ...this.node(), type: "lowpass", frequency: new FakeParam(), Q: new FakeParam() };
  }
  createGain() {
    return { ...this.node(), gain: new FakeParam() };
  }
  createBuffer(_channels: number, length: number, sampleRate: number) {
    return { sampleRate, getChannelData: () => new Float32Array(length) };
  }
}

/** 统一规则里的时长上限，单位秒；节点收尾留 0.02 秒余量 */
const LIMIT: Record<string, number> = { 操作: 0.08, 结果: 0.4, 通讯: 0.4, 物件: 0.6 };

beforeEach(() => {
  nodes = 0;
  stops = [];
  vi.resetModules();
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext;
});

afterEach(() => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
});

describe("sound 音效库", () => {
  it("名字和音效页目录一一对应", async () => {
    const { SOUND_EFFECT_NAMES } = await import("@/lib/sound");
    const { SOUND_CATALOG } = await import("@/app/sounds/sounds-client");
    expect(SOUND_EFFECT_NAMES).toHaveLength(42);
    expect(new Set(SOUND_EFFECT_NAMES).size).toBe(42);
    expect(SOUND_CATALOG.map((entry) => entry.name)).toEqual([...SOUND_EFFECT_NAMES]);
  });

  it("42 个音效都能播放，新增的不超时长上限", async () => {
    const { playSound, SOUND_EFFECT_NAMES } = await import("@/lib/sound");
    const { SOUND_CATALOG } = await import("@/app/sounds/sounds-client");
    for (const name of SOUND_EFFECT_NAMES) {
      stops = [];
      nodes = 0;
      expect(() => playSound(name)).not.toThrow();
      expect(nodes, name).toBeGreaterThan(0);
      const group = SOUND_CATALOG.find((entry) => entry.name === name)?.group ?? "";
      const limit = LIMIT[group];
      if (limit !== undefined) expect(Math.max(...stops), name).toBeLessThanOrEqual(limit + 0.02);
    }
  });

  it("静音和页面隐藏时不创建任何节点", async () => {
    const { playSound, setSoundMuted } = await import("@/lib/sound");
    setSoundMuted(true);
    playSound("notify");
    expect(nodes).toBe(0);
    setSoundMuted(false);

    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    playSound("notify");
    expect(nodes).toBe(0);
  });

  it("嘀嗒连续触发时 30ms 内只响一次", async () => {
    const { playSound } = await import("@/lib/sound");
    const now = vi.spyOn(performance, "now");
    now.mockReturnValue(1000);
    playSound("tick");
    const first = nodes;
    expect(first).toBeGreaterThan(0);
    now.mockReturnValue(1010);
    playSound("tick");
    expect(nodes).toBe(first);
    now.mockReturnValue(1040);
    playSound("tick");
    expect(nodes).toBeGreaterThan(first);
    now.mockRestore();
  });
});
