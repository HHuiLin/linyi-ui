"use client";

/**
 * 宣纸洇墨 —— real-time ink-on-xuan-paper simulation (WebGL1, RGBA8 ping-pong; works on Safari / mobile)
 *
 * 每个纹素存四个量：R 纸中水分 · G 悬浮在水里的墨 · B 已沉积在纤维上的墨
 *  1. 毛细扩散：水沿纸纤维向四邻扩散，纤维疏密决定快慢（横向略快，像楮皮纤维）
 *  2. 墨随水走：只有湿的地方墨才会移动
 *  3. 边缘积墨：湿区边界（水分梯度大）沉积最快 → 干后边缘更深
 *  4. 蒸发：抖动取整，8 位存储也能慢慢干透；干了的地方墨全部沉积
 *  5. 飞白：运笔越快水越少，按垂直于笔迹的方向生成断续的笔毛纹
 */

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type InkPaperBrush = "wet" | "dry";
export type InkPaperInk = "dark" | "light";
type Brush = InkPaperBrush;
type Ink = InkPaperInk;

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const COMMON = `
precision highp float;
varying vec2 v;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// 宣纸纤维：长横纤维 + 少量竖纤维 + 细绒
float fiber(vec2 uv, vec2 res) {
  vec2 q = uv * res;
  float l1 = vnoise(q * vec2(0.035, 0.55));
  float l2 = vnoise((q + 31.7) * vec2(0.5, 0.04));
  float fine = vnoise(q * 0.8);
  return 0.5 + 0.28 * l1 + 0.12 * l2 + 0.1 * fine;
}
`;

const UPDATE = COMMON + `
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform vec4 uSeg;
uniform float uRadius, uBrushOn, uWater, uInk, uDry, uSeed, uStroke, uAspect, uAlong;

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec4 c = texture2D(uState, v);
  vec4 n = texture2D(uState, v + vec2(0.0, uTexel.y));
  vec4 s = texture2D(uState, v - vec2(0.0, uTexel.y));
  vec4 e = texture2D(uState, v + vec2(uTexel.x, 0.0));
  vec4 w = texture2D(uState, v - vec2(uTexel.x, 0.0));
  float f = fiber(v, uRes);
  float r = hash(v * uRes + uSeed);

  float water = c.r, pig = c.g, dep = c.b;

  // 1. capillary spread, slightly anisotropic along the long fibres
  float wIso = (n.r + s.r + e.r + w.r) * 0.25;
  float wAni = (e.r + w.r) * 0.3 + (n.r + s.r) * 0.2;
  water += (mix(wIso, wAni, 0.5) - water) * 0.9 * f;

  // 2. pigment rides the water
  float wet = smoothstep(0.01, 0.12, water);
  float pAvg = (n.g + s.g + e.g + w.g) * 0.25;
  pig += (pAvg - pig) * 0.55 * f * wet;   // fibre density drives the bleed → feathery edge

  // 3. edge deposition at the wet front
  float grad = length(vec2(e.r - w.r, n.r - s.r));
  float settle = pig * (0.012 + grad * 0.12);   // most ink settles where it lands; some rides to the rim

  // 4. evaporation (dithered so 8-bit storage still dries)
  water = max(water - (1.0 / 255.0) * step(r, 0.3), 0.0);
  if (water < 0.02) settle = pig;
  settle = min(settle, pig);
  dep = min(dep + settle, 1.0);
  pig -= settle;

  // 5. brush stamp with dry-brush bristle streaks (飞白)
  vec2 asp = vec2(uAspect, 1.0);
  vec2 a = uSeg.xy * asp, b = uSeg.zw * asp, p = v * asp;
  float d = segDist(p, a, b);
  vec2 ba = b - a;
  vec2 dir = dot(ba, ba) > 1e-10 ? normalize(ba) : vec2(1.0, 0.0);
  float t = dot(p - a, vec2(-dir.y, dir.x));
  float along = uAlong + dot(p - a, dir);
  // ragged edge: width breathes along the stroke
  float rr = uRadius * (0.86 + 0.28 * vnoise(vec2(along * 28.0, uStroke + 7.0)));
  float k = (1.0 - smoothstep(rr * 0.5, rr, d)) * uBrushOn;
  // bristle lines that break along the stroke (飞白)
  float streak = vnoise(vec2(t * 240.0, along * 4.0 + uStroke));
  float bristle = mix(1.0, smoothstep(0.32, 0.6, streak), uDry);
  water = max(water, k * uWater * mix(1.0, bristle, 0.8));
  pig = min(max(pig, k * uInk * bristle) + k * uInk * bristle * 0.06, 1.0);   // lingering brush loads more ink

  float dither = (r - 0.5) / 255.0;
  gl_FragColor = vec4(water + dither, pig + dither, dep, 1.0);
}
`;

const RENDER = COMMON + `
uniform sampler2D uState;
uniform vec2 uRes;
uniform vec3 uPaper, uInkCol;
uniform float uQuant;
void main() {
  vec4 c = texture2D(uState, v);
  float density = clamp(c.b + c.g * 0.95, 0.0, 1.5);
  float ink = 1.0 - exp(-density * 4.0);
  // fibrous wisps: partial ink follows the paper fibres (feathery bleed edge)
  float wisp = vnoise(v * uRes * vec2(0.22, 1.9)) * 0.6 + vnoise(v * uRes * vec2(1.1, 0.35)) * 0.4;
  ink *= mix(1.0, 0.45 + 1.1 * wisp, smoothstep(0.9, 0.1, ink) * 0.7);
  if (uQuant > 0.5) {
    float q = ink * 4.0;
    ink = (floor(q) + smoothstep(0.4, 0.6, fract(q))) / 4.0;
  }
  vec2 sp = gl_FragCoord.xy;
  float g = vnoise(sp * 0.9) * 0.5 + vnoise(sp * 0.23) * 0.5;
  float fib = fiber(v, uRes);
  vec3 paper = uPaper * (0.955 + 0.03 * g + 0.045 * (fib - 0.65));
  vec3 col = paper * mix(vec3(1.0), uInkCol / max(uPaper, vec3(0.001)), ink);
  col *= 1.0 - smoothstep(0.05, 0.6, c.r) * 0.05;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
  return sh;
}

function program(gl: WebGLRenderingContext, frag: string) {
  const pr = gl.createProgram()!;
  gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(pr, 0, "p");
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "link");
  return pr;
}

export interface InkPaperProps {
  /** Sheet height in px. */
  height?: number;
  defaultBrush?: InkPaperBrush;
  defaultInk?: InkPaperInk;
  /** 墨分五色: quantize the drawing into five ink tones. */
  defaultQuantize?: boolean;
  /** Paint an opening stroke so the sheet is never blank. */
  introStroke?: boolean;
  /** Show the brush / ink / tone controls under the sheet. */
  controls?: boolean;
  className?: string;
}

export function InkPaper({
  height = 360,
  defaultBrush = "wet",
  defaultInk = "dark",
  defaultQuantize = false,
  introStroke = true,
  controls = true,
  className,
}: InkPaperProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brush, setBrush] = useState<Brush>(defaultBrush);
  const [ink, setInk] = useState<Ink>(defaultInk);
  const [quant, setQuant] = useState(defaultQuantize);
  const [failed, setFailed] = useState(false);
  const settings = useRef({ brush, ink, quant, clear: 0 });
  settings.current.brush = brush;
  settings.current.ink = ink;
  settings.current.quant = quant;

  // 卸载时延迟一拍释放 WebGL 上下文；若同一画布随即重新挂载（严格模式二次执行或参数变化重建），则撤销释放
  const releaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    if (releaseTimerRef.current) {
      clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
    }
    const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: false, premultipliedAlpha: false });
    if (!gl) {
      setFailed(true);
      return;
    }

    let up: WebGLProgram, rd: WebGLProgram;
    try {
      up = program(gl, UPDATE);
      rd = program(gl, RENDER);
    } catch {
      setFailed(true);
      return;
    }

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let simW = 0, simH = 0;
    let tex: WebGLTexture[] = [];
    let fbo: WebGLFramebuffer[] = [];
    let cur = 0;

    const makeTargets = () => {
      tex.forEach((t) => gl.deleteTexture(t));
      fbo.forEach((f) => gl.deleteFramebuffer(f));
      tex = [];
      fbo = [];
      for (let i = 0; i < 2; i++) {
        const t = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, simW, simH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const f = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        tex.push(t);
        fbo.push(f);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      const nextW = Math.min(640, Math.round(rect.width));
      const nextH = Math.round(nextW * (height / Math.max(rect.width, 1)));
      if (nextW !== simW || nextH !== simH) {
        simW = nextW;
        simH = nextH;
        makeTargets();
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // pointer → brush segments (uv space, y up)
    let down = false;
    let last: [number, number] | null = null;
    let pending: [number, number] | null = null;
    let pressure = 0.5;
    let strokeSeed = Math.random() * 100;
    const toUv = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    };
    const onDown = (e: PointerEvent) => {
      down = true;
      canvas.setPointerCapture(e.pointerId);
      last = toUv(e);
      pending = last;
      pressure = e.pressure > 0 && e.pointerType === "pen" ? e.pressure : 0.5;
      strokeSeed = Math.random() * 100;
      smoothSpeed = 0;
      strokeLen = 0;
      strokeAge = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      pending = toUv(e);
      if (e.pointerType === "pen" && e.pressure > 0) pressure = e.pressure;
    };
    const onUp = () => {
      down = false;
      last = null;
      pending = null;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    // a scripted opening stroke so the sheet is never empty
    let intro = introStroke ? 0 : 60;
    const introPoint = (t: number): [number, number] => [0.14 + 0.72 * t, 0.42 + 0.16 * Math.sin(t * Math.PI * 1.15) - 0.06 * t];

    // visibility gating: only simulate while on screen and tab visible
    // 离屏或标签页隐藏时彻底停止帧循环（不再空转 requestAnimationFrame），回到视口后再恢复
    let onScreen = true;
    let running = false;
    let startLoop = () => {};
    const io = new IntersectionObserver(([en]) => {
      onScreen = en.isIntersecting;
      if (onScreen) startLoop();
    });
    io.observe(wrap);
    const onVisibility = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const uU = (n: string) => gl.getUniformLocation(up, n);
    const uR = (n: string) => gl.getUniformLocation(rd, n);
    const U = {
      state: uU("uState"), texel: uU("uTexel"), res: uU("uRes"), seg: uU("uSeg"), radius: uU("uRadius"),
      on: uU("uBrushOn"), water: uU("uWater"), ink: uU("uInk"), dry: uU("uDry"), seed: uU("uSeed"),
      stroke: uU("uStroke"), aspect: uU("uAspect"), along: uU("uAlong"),
    };
    const R = { state: uR("uState"), res: uR("uRes"), paper: uR("uPaper"), inkCol: uR("uInkCol"), quant: uR("uQuant") };

    let smoothSpeed = 0;
    let strokeLen = 0;
    let strokeAge = 0;
    let clearSeen = settings.current.clear;
    let raf = 0;
    const frame = () => {
      if (!onScreen || document.hidden) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);

      if (settings.current.clear !== clearSeen) {
        clearSeen = settings.current.clear;
        makeTargets();
        intro = introStroke ? 0 : 60;
        strokeLen = 0;
        strokeAge = 0;
      }

      // brush segment for this frame
      let seg: [number, number, number, number] | null = null;
      let speed = 0;
      if (intro < 60) {
        const a = introPoint(intro / 60);
        const b = introPoint((intro + 1) / 60);
        seg = [a[0], a[1], b[0], b[1]];
        speed = 0.006 + (intro / 60) * 0.01;
        intro++;
      } else if (down && pending) {
        const a = last ?? pending;
        seg = [a[0], a[1], pending[0], pending[1]];
        speed = Math.hypot(pending[0] - a[0], pending[1] - a[1]);
        last = pending;
      }
      const alongStart = strokeLen;
      if (seg) {
        smoothSpeed = smoothSpeed * 0.8 + speed * 0.2;   // steady width → no beading
        speed = smoothSpeed;
        strokeLen += Math.hypot((seg[2] - seg[0]) * (simW / simH), seg[3] - seg[1]);
        strokeAge++;
      }

      const s = settings.current;
      const dryBase = s.brush === "dry" ? 0.85 : 0.05;
      // the brush runs dry as the stroke gets longer → 飞白 gathers toward the tail
      const load = Math.max(0.2, 1 - strokeLen * 0.45);
      const dry = Math.min(1, dryBase + speed * 2 + (1 - load) * 0.9);
      const water = (s.brush === "dry" ? 0.06 : 1) * (1 - Math.min(0.6, speed * 5)) * (0.4 + 0.6 * load);
      const inkAmt = (s.ink === "dark" ? 0.95 : 0.16) * (0.55 + 0.45 * load);
      const press = Math.min(1, 0.5 + strokeAge * 0.1);   // the brush settles onto the paper
      const radius = (0.018 + pressure * 0.03) * (1 - Math.min(0.5, speed * 6)) * press;

      gl.useProgram(up);
      gl.uniform1i(U.state, 0);
      gl.uniform2f(U.texel, 1 / simW, 1 / simH);
      gl.uniform2f(U.res, simW, simH);
      gl.uniform1f(U.aspect, simW / simH);
      gl.uniform1f(U.radius, radius);
      gl.uniform1f(U.water, water);
      gl.uniform1f(U.ink, inkAmt);
      gl.uniform1f(U.dry, dry);
      gl.uniform1f(U.stroke, strokeSeed);
      gl.uniform1f(U.along, alongStart);
      gl.viewport(0, 0, simW, simH);
      const s4: [number, number, number, number] = seg ?? [0, 0, 0, 0];
      for (let i = 0; i < 5; i++) {
        gl.uniform4f(U.seg, s4[0], s4[1], s4[2], s4[3]);
        gl.uniform1f(U.on, seg && i === 0 ? 1 : 0);
        gl.uniform1f(U.seed, Math.random() * 1000);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - cur]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        cur = 1 - cur;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(rd);
      gl.uniform1i(R.state, 0);
      gl.uniform2f(R.res, simW, simH);
      gl.uniform3f(R.paper, 0.953, 0.937, 0.898);
      gl.uniform3f(R.inkCol, 0.07, 0.06, 0.055);
      gl.uniform1f(R.quant, s.quant ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    startLoop = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    startLoop();

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      tex.forEach((t) => gl.deleteTexture(t));
      fbo.forEach((f) => gl.deleteFramebuffer(f));
      gl.deleteBuffer(quad);
      gl.deleteProgram(up);
      gl.deleteProgram(rd);
      releaseTimerRef.current = setTimeout(() => {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
    };
  }, [height, introStroke]);

  const seg = (on: boolean) =>
    `px-3 min-h-[30px] rounded-full text-[11px] transition-colors ${on ? "lacquer-thumb text-fg" : "text-fg-secondary hover:text-fg"}`;

  return (
    <div className={cn("w-full space-y-3", className)}>
      <div ref={wrapRef} className="inset-well relative" style={{ height }}>
        {failed ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-fg-secondary">
            当前浏览器不支持 WebGL，无法运行洇墨模拟
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            style={{ touchAction: "none" }}
            aria-label="宣纸画布：按住拖动作画"
          />
        )}
      </div>
      {controls && (
      <div className="flex flex-wrap items-center gap-2">
        <div className="tactile-track inline-flex p-[3px] rounded-full" role="group" aria-label="笔法">
          <button type="button" aria-pressed={brush === "wet"} className={seg(brush === "wet")} onClick={() => setBrush("wet")}>湿笔</button>
          <button type="button" aria-pressed={brush === "dry"} className={seg(brush === "dry")} onClick={() => setBrush("dry")}>干笔飞白</button>
        </div>
        <div className="tactile-track inline-flex p-[3px] rounded-full" role="group" aria-label="墨色">
          <button type="button" aria-pressed={ink === "dark"} className={seg(ink === "dark")} onClick={() => setInk("dark")}>浓墨</button>
          <button type="button" aria-pressed={ink === "light"} className={seg(ink === "light")} onClick={() => setInk("light")}>淡墨</button>
        </div>
        <button type="button" aria-pressed={quant} onClick={() => setQuant((q) => !q)} className="tactile px-3 min-h-[30px] rounded-full text-[11px]">
          墨分五色{quant ? " · 开" : ""}
        </button>
        <button type="button" onClick={() => (settings.current.clear += 1)} className="ui-btn ui-btn-solid px-3.5 min-h-[30px] text-[11px]">
          <span>换一张纸</span>
        </button>
      </div>
      )}
    </div>
  );
}
