"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export interface ShaderBackgroundColors {
  /** 纸色，默认读 --bg-canvas */
  paper?: string;
  /** 墨色，默认读 --fg-primary */
  ink?: string;
  /** 一点点点缀色，默认读 --seal-ink */
  accent?: string;
}

export interface ShaderBackgroundProps extends React.ComponentPropsWithRef<"div"> {
  /** 覆盖默认颜色，可以写任意 CSS 颜色或 var() */
  colors?: ShaderBackgroundColors;
  /** 流速，0 为静止 */
  speed?: number;
  /** 墨的多少，0 到 1 */
  density?: number;
  /** 颗粒感，0 到 1 */
  grain?: number;
  /** 点缀色的多少，0 到 1 */
  accentAmount?: number;
  /** 暂停 */
  paused?: boolean;
  /** 像素比上限，越低越省电 */
  maxPixelRatio?: number;
}

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// 多层噪声做两次坐标扭曲，像墨在纸上晕开再被水推着走
const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uDensity;
uniform float uGrain;
uniform float uAccentAmount;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y * 1.4;
  float t = uTime;
  vec2 q = vec2(fbm(uv + vec2(0.0, t * 0.05)), fbm(uv + vec2(5.2, 1.3) - t * 0.04));
  vec2 r = vec2(fbm(uv + 3.0 * q + vec2(1.7, 9.2) + t * 0.03), fbm(uv + 3.0 * q + vec2(8.3, 2.8) - t * 0.02));
  float f = fbm(uv + 3.0 * r);
  float edge = 0.96 - uDensity * 0.45;
  float ink = smoothstep(edge - 0.34, edge + 0.12, f + 0.2 * length(q));
  // 墨层内部再叠一层噪声，分出焦浓重淡清，不是一整块黑
  float tone = 0.45 + 0.55 * fbm(uv * 2.3 + r * 1.5 - t * 0.02);
  vec3 col = mix(uPaper, uInk, ink * tone * 0.8);
  float seal = smoothstep(0.64, 0.76, fbm(uv * 1.1 + q * 2.0 + vec2(11.0, 4.0))) * (1.0 - ink * 0.8) * uAccentAmount;
  col = mix(col, uAccent, clamp(seal, 0.0, 0.45));
  col += (hash(gl_FragCoord.xy + fract(t) * 97.0) - 0.5) * uGrain * 0.09;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** 用 1×1 画布把任意 CSS 颜色转成 0 到 1 的 RGB，oklch 和 var() 都能读 */
function readColor(host: HTMLElement, value: string): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.display = "none";
  host.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [0.5, 0.5, 0.5];
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * 墨韵流动背景：一段自写的 WebGL 着色器，多层噪声叠出墨在宣纸上晕开的样子。
 * 颜色读主题变量，明暗切换时重新读取。离开视口或页面切到后台时停帧，减弱动效时只画一帧。
 * 不支持 WebGL 时退回同色系的 CSS 渐变。
 */
export function ShaderBackground({
  colors,
  speed = 0.35,
  density = 0.5,
  grain = 0.35,
  accentAmount = 0.35,
  paused = false,
  maxPixelRatio = 1.5,
  className,
  children,
  ...props
}: ShaderBackgroundProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = React.useState(false);

  // 参数放进引用，改参数不必重建 WebGL
  const settings = React.useRef({ speed, density, grain, accentAmount, paused, reduceMotion });
  settings.current = { speed, density, grain, accentAmount, paused, reduceMotion };
  const colorKey = `${colors?.paper ?? ""}|${colors?.ink ?? ""}|${colors?.accent ?? ""}`;
  const wake = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    wake.current();
  }, [speed, density, grain, accentAmount, paused, reduceMotion]);

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl || gl.isContextLost()) {
      setFallback(true);
      return;
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    // 一个盖满屏幕的大三角形
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uRes = u("uRes");
    const uTime = u("uTime");
    const uPaper = u("uPaper");
    const uInk = u("uInk");
    const uAccent = u("uAccent");
    const uDensity = u("uDensity");
    const uGrain = u("uGrain");
    const uAccentAmount = u("uAccentAmount");

    const applyColors = () => {
      gl.uniform3fv(uPaper, readColor(host, colors?.paper ?? "var(--bg-canvas)"));
      gl.uniform3fv(uInk, readColor(host, colors?.ink ?? "var(--fg-primary)"));
      gl.uniform3fv(uAccent, readColor(host, colors?.accent ?? "var(--seal-ink)"));
    };
    applyColors();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      const width = Math.max(1, Math.round(host.clientWidth * ratio));
      const height = Math.max(1, Math.round(host.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uRes, width, height);
    };

    let raf = 0;
    let visible = true;
    let time = 4.2;
    let last = performance.now();

    const draw = () => {
      const s = settings.current;
      gl.uniform1f(uTime, time);
      gl.uniform1f(uDensity, s.density);
      gl.uniform1f(uGrain, s.grain);
      gl.uniform1f(uAccentAmount, s.accentAmount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const running = () => {
      const s = settings.current;
      return visible && !document.hidden && !s.paused && !s.reduceMotion && s.speed > 0;
    };

    const frame = (now: number) => {
      raf = 0;
      time += (Math.min(64, now - last) / 1000) * settings.current.speed;
      last = now;
      draw();
      if (running()) raf = requestAnimationFrame(frame);
    };

    /** 参数变了、回到视口或页面回到前台时：画一帧，需要的话接着跑 */
    const start = () => {
      if (raf) return;
      last = performance.now();
      draw();
      if (running()) raf = requestAnimationFrame(frame);
    };
    wake.current = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      start();
    };

    resize();
    start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(host);

    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // 明暗主题切换：根元素的类名或属性变了就重新读颜色
    const themeObserver = new MutationObserver(() => {
      applyColors();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style", "data-preset"] });

    const onLost = (event: Event) => {
      event.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      wake.current = () => {};
      resizeObserver.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      // 不主动 loseContext：同一块画布重新挂载（含开发模式的双跑）会拿回同一个上下文，丢掉就只能退回兜底
    };
    // 颜色和像素比改了才重建，其余参数走引用
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorKey, maxPixelRatio]);

  const paper = colors?.paper ?? "var(--bg-canvas)";
  const ink = colors?.ink ?? "var(--fg-primary)";
  const accent = colors?.accent ?? "var(--seal-ink)";

  return (
    <div ref={hostRef} className={cn("relative isolate overflow-hidden", className)} {...props}>
      {fallback ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background: [
              `radial-gradient(60% 50% at 22% 30%, color-mix(in oklab, ${ink} ${Math.round(density * 42)}%, transparent), transparent 70%)`,
              `radial-gradient(45% 40% at 78% 68%, color-mix(in oklab, ${ink} ${Math.round(density * 30)}%, transparent), transparent 70%)`,
              `radial-gradient(28% 24% at 66% 26%, color-mix(in oklab, ${accent} ${Math.round(accentAmount * 40)}%, transparent), transparent 70%)`,
              paper,
            ].join(", "),
          }}
        />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      )}
      {children}
    </div>
  );
}
