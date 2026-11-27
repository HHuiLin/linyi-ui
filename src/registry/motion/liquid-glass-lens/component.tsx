"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type LensThemeMode = "paper" | "obsidian";

export interface LiquidGlassLensProps {
  refract?: number;
  dispersion?: number;
  blur?: number;
  bezel?: number;
  merge?: boolean;
  height?: number;
  theme?: LensThemeMode;
  forcedTheme?: LensThemeMode;
  pillLabel?: string;
  orbLabel?: string;
  className?: string;
}

const VS_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FS_SRC = `
  precision highp float;
  varying vec2 v_uv;

  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform vec2 u_pillPos;
  uniform vec2 u_pillHalf;
  uniform vec2 u_orbPos;
  uniform float u_orbRad;
  uniform float u_refract;
  uniform float u_disp;
  uniform float u_blur;
  uniform float u_bezel;
  uniform float u_dark;
  uniform float u_mergeK;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  float smin(float a, float b, float k) {
    if (k <= 0.01) return min(a, b);
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float mapSD(vec2 p) {
    float dPill = sdRoundedBox(p - u_pillPos, u_pillHalf, u_pillHalf.y);
    float dOrb  = length(p - u_orbPos) - u_orbRad;
    return smin(dPill, dOrb, u_mergeK);
  }

  vec3 sampleOptical(vec2 uv, float radiusPx) {
    if (radiusPx < 0.15) {
      return texture2D(u_tex, clamp(uv, 0.001, 0.999)).rgb;
    }
    vec2 texel = radiusPx / u_res;
    vec3 acc = texture2D(u_tex, clamp(uv, 0.001, 0.999)).rgb * 0.24;
    acc += texture2D(u_tex, clamp(uv + vec2( 1.0,  0.0) * texel, 0.001, 0.999)).rgb * 0.10;
    acc += texture2D(u_tex, clamp(uv + vec2(-1.0,  0.0) * texel, 0.001, 0.999)).rgb * 0.10;
    acc += texture2D(u_tex, clamp(uv + vec2( 0.0,  1.0) * texel, 0.001, 0.999)).rgb * 0.10;
    acc += texture2D(u_tex, clamp(uv + vec2( 0.0, -1.0) * texel, 0.001, 0.999)).rgb * 0.10;
    acc += texture2D(u_tex, clamp(uv + vec2( 0.707,  0.707) * texel, 0.001, 0.999)).rgb * 0.09;
    acc += texture2D(u_tex, clamp(uv + vec2(-0.707,  0.707) * texel, 0.001, 0.999)).rgb * 0.09;
    acc += texture2D(u_tex, clamp(uv + vec2( 0.707, -0.707) * texel, 0.001, 0.999)).rgb * 0.09;
    acc += texture2D(u_tex, clamp(uv + vec2(-0.707, -0.707) * texel, 0.001, 0.999)).rgb * 0.09;
    return acc;
  }

  void main() {
    vec2 p = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
    vec2 bgUV = vec2(v_uv.x, 1.0 - v_uv.y);
    vec3 bg = texture2D(u_tex, bgUV).rgb;

    float sd = mapSD(p);
    float sdShad = mapSD(p - vec2(0.0, 7.0));
    float shadowAlpha = exp(-max(sdShad, 0.0) * 0.085) * (u_dark > 0.5 ? 0.50 : 0.17);
    vec3 baseCol = mix(bg, vec3(0.03, 0.03, 0.025), shadowAlpha * smoothstep(-2.0, 4.0, sd));

    if (sd > 1.5) {
      gl_FragColor = vec4(baseCol, 1.0);
      return;
    }

    float dIn = max(-sd, 0.0);
    vec2 grad = vec2(
      mapSD(p + vec2(1.0, 0.0)) - mapSD(p - vec2(1.0, 0.0)),
      mapSD(p + vec2(0.0, 1.0)) - mapSD(p - vec2(0.0, 1.0))
    );
    float gLen = length(grad);
    grad = gLen > 0.0001 ? grad / gLen : vec2(0.0, -1.0);

    float t = clamp(dIn / max(u_bezel, 4.0), 0.0, 1.0);
    float u = 1.0 - t;
    float denom = pow(max(0.025, 1.0 - u*u*u*u), 0.75);
    float slope = min((u*u*u) / denom, 3.0);

    vec3 N = normalize(vec3(grad * slope * 0.85, 1.0));
    float edgeEnvelope = smoothstep(0.0, 1.8, dIn);
    vec2 bezelShift = -grad * (slope * u_refract * 20.0 * edgeEnvelope) / u_res;
    vec2 relPill = (p - u_pillPos) / u_res;
    vec2 domeShift = -relPill * (0.045 * u_refract * (1.0 - u * 0.5));
    vec2 totalShift = bezelShift + domeShift;

    float spread = u_disp * 0.28;
    float blurPx = u_blur * 14.0;
    float chR = sampleOptical(bgUV + totalShift * (1.0 + spread), blurPx).r;
    float chG = sampleOptical(bgUV + totalShift,                  blurPx).g;
    float chB = sampleOptical(bgUV + totalShift * (1.0 - spread), blurPx).b;
    vec3 glassCol = vec3(chR, chG, chB);

    float luma = dot(glassCol, vec3(0.299, 0.587, 0.114));
    glassCol = mix(vec3(luma), glassCol, 1.22);

    vec3 tint = u_dark > 0.5 ? vec3(1.0, 0.99, 0.97) : vec3(1.0);
    float tintAmt = u_dark > 0.5 ? (0.06 + u_blur * 0.08) : (0.14 + u_blur * 0.16);
    glassCol = mix(glassCol, tint, tintAmt);

    vec3 L1 = normalize(vec3(-0.62, -0.72, 0.34));
    vec3 L2 = normalize(vec3( 0.65,  0.68, 0.36));
    float rimZone = smoothstep(1.0, 0.0, t);
    float spec1 = pow(max(dot(N, L1), 0.0), 8.0)  * rimZone;
    float spec2 = pow(max(dot(N, L2), 0.0), 11.0) * rimZone * 0.68;

    float rimArc = exp(-pow((dIn - 1.3) / 1.15, 2.0));
    float diagMod = 0.25 + 0.75 * pow(abs(dot(grad, normalize(vec2(-0.70, -0.71)))), 1.6);
    float innerDarkRim = exp(-pow((dIn - 3.6) / 2.2, 2.0)) * (u_dark > 0.5 ? 0.18 : 0.09);

    glassCol -= vec3(innerDarkRim);
    glassCol += vec3(1.0) * (spec1 * 0.58 + spec2 * 0.40 + rimArc * diagMod * (u_dark > 0.5 ? 0.62 : 0.85));

    float topSheen = smoothstep(u_pillHalf.y * 0.8, -u_pillHalf.y, p.y - u_pillPos.y) * 0.06;
    glassCol += vec3(topSheen);

    float mask = smoothstep(1.2, -1.2, sd);
    gl_FragColor = vec4(mix(baseCol, clamp(glassCol, 0.0, 1.0), mask), 1.0);
  }
`;

function readDocumentTheme(): LensThemeMode {
  if (typeof document === "undefined") return "paper";
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "obsidian" ? "obsidian" : "paper";
}

export function LiquidGlassLens({
  refract = 0.85,
  dispersion = 0.75,
  blur = 0.12,
  bezel = 24,
  merge = true,
  height = 300,
  theme,
  forcedTheme,
  pillLabel = "拖动透镜",
  orbLabel = "+",
  className,
}: LiquidGlassLensProps) {
  const explicitTheme = theme ?? forcedTheme;
  const [observedTheme, setObservedTheme] = useState<LensThemeMode>("paper");

  useEffect(() => {
    if (explicitTheme) return;
    setObservedTheme(readDocumentTheme());
    const mo = new MutationObserver(() => {
      setObservedTheme(readDocumentTheme());
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, [explicitTheme]);

  const activeTheme: LensThemeMode = explicitTheme ?? observedTheme;

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillLabelRef = useRef<HTMLDivElement>(null);
  const orbLabelRef = useRef<HTMLDivElement>(null);

  const paramsRef = useRef({ refract, dispersion, blur, bezel, merge, activeTheme });
  paramsRef.current = { refract, dispersion, blur, bezel, merge, activeTheme };

  const redrawTexRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    redrawTexRef.current?.();
  }, [activeTheme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: true, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VS_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (prog) gl.deleteProgram(prog);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      u_tex: gl.getUniformLocation(prog, "u_tex"),
      u_res: gl.getUniformLocation(prog, "u_res"),
      u_pillPos: gl.getUniformLocation(prog, "u_pillPos"),
      u_pillHalf: gl.getUniformLocation(prog, "u_pillHalf"),
      u_orbPos: gl.getUniformLocation(prog, "u_orbPos"),
      u_orbRad: gl.getUniformLocation(prog, "u_orbRad"),
      u_refract: gl.getUniformLocation(prog, "u_refract"),
      u_disp: gl.getUniformLocation(prog, "u_disp"),
      u_blur: gl.getUniformLocation(prog, "u_blur"),
      u_bezel: gl.getUniformLocation(prog, "u_bezel"),
      u_dark: gl.getUniformLocation(prog, "u_dark"),
      u_mergeK: gl.getUniformLocation(prog, "u_mergeK"),
    };

    const bgTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const bgCanvas = document.createElement("canvas");
    const bgCtx = bgCanvas.getContext("2d");
    if (!bgCtx) {
      gl.deleteTexture(bgTex);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      return;
    }

    let cssW = Math.max(240, Math.round(wrap.clientWidth));
    let cssH = Math.max(180, Math.round(wrap.clientHeight));
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pill = { x: cssW * 0.36, y: cssH * 0.68, hw: 76, hh: 26, targetHw: 76, targetHh: 26 };
    const orb = { x: cssW * 0.74, y: cssH * 0.68, r: 24 };

    const drawBg = () => {
      const dark = paramsRef.current.activeTheme === "obsidian";
      const accentHex = dark ? "#DA523B" : "#C23B26";
      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      bgCanvas.width = w;
      bgCanvas.height = h;

      bgCtx.save();
      bgCtx.scale(dpr, dpr);

      bgCtx.fillStyle = dark ? "#12110F" : "#EFECE4";
      bgCtx.fillRect(0, 0, cssW, cssH);

      bgCtx.strokeStyle = dark ? "rgba(245,236,218,0.055)" : "rgba(54,44,30,0.065)";
      bgCtx.lineWidth = 1;
      for (let x = 20; x < cssW; x += 20) {
        bgCtx.beginPath();
        bgCtx.moveTo(x + 0.5, 0);
        bgCtx.lineTo(x + 0.5, cssH);
        bgCtx.stroke();
      }
      for (let y = 20; y < cssH; y += 20) {
        bgCtx.beginPath();
        bgCtx.moveTo(0, y + 0.5);
        bgCtx.lineTo(cssW, y + 0.5);
        bgCtx.stroke();
      }

      const bars = [accentHex, "#2563EB", "#2C6B5E", "#B4690E", dark ? "#F3EFE6" : "#1F1C18"];
      bars.forEach((c, i) => {
        bgCtx.fillStyle = c;
        bgCtx.beginPath();
        bgCtx.roundRect(22 + i * 40, 24, 30, 9, 4.5);
        bgCtx.fill();
      });

      const midY = cssH * 0.44;
      bgCtx.fillStyle = dark ? "rgba(243,239,230,0.16)" : "rgba(31,28,24,0.16)";
      bgCtx.fillRect(22, midY - 48, cssW - 44, 1.5);

      const fontSize = cssW < 340 ? 28 : cssW < 420 ? 38 : 48;
      bgCtx.fillStyle = dark ? "#F3EFE6" : "#1F1C18";
      bgCtx.font = `600 ${fontSize}px -apple-system, "PingFang SC", sans-serif`;
      bgCtx.fillText("Linyi UI", 22, midY + 4);
      const wBrand = bgCtx.measureText("Linyi UI").width;

      bgCtx.fillStyle = accentHex;
      bgCtx.font = `italic 400 ${fontSize}px "New York", "Iowan Old Style", Georgia, serif`;
      bgCtx.fillText("Optical", 22 + wBrand + 10, midY + 4);

      const stripY = midY + 28;
      for (let x = 22; x < cssW - 116; x += 14) {
        bgCtx.fillStyle = dark ? "rgba(243,241,236,0.22)" : "rgba(22,22,20,0.20)";
        bgCtx.fillRect(x, stripY, 5, 18);
      }
      bgCtx.fillStyle = accentHex;
      bgCtx.beginPath();
      bgCtx.roundRect(Math.max(22, cssW - 104), stripY, 82, 18, 9);
      bgCtx.fill();

      bgCtx.fillStyle = dark ? "rgba(243,241,236,0.16)" : "rgba(22,22,20,0.16)";
      bgCtx.fillRect(22, stripY + 32, cssW - 44, 1.5);

      bgCtx.restore();

      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas);
    };

    redrawTexRef.current = drawBg;
    drawBg();

    const ro = new ResizeObserver(() => {
      cssW = Math.max(240, Math.round(wrap.clientWidth));
      cssH = Math.max(180, Math.round(wrap.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      pill.x = Math.min(cssW - pill.hw - 8, Math.max(pill.hw + 8, pill.x));
      pill.y = Math.min(cssH - pill.hh - 8, Math.max(pill.hh + 8, pill.y));
      orb.x = Math.min(cssW - orb.r - 8, Math.max(orb.r + 8, orb.x));
      orb.y = Math.min(cssH - orb.r - 8, Math.max(orb.r + 8, orb.y));
      drawBg();
    });
    ro.observe(wrap);

    let dragTarget: "pill" | "orb" | null = null;
    let ox = 0;
    let oy = 0;

    const onDown = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      if (Math.hypot(mx - orb.x, my - orb.y) <= orb.r + 10) {
        dragTarget = "orb";
        ox = orb.x - mx;
        oy = orb.y - my;
      } else {
        dragTarget = "pill";
        const hit = Math.abs(mx - pill.x) <= pill.hw + 14 && Math.abs(my - pill.y) <= pill.hh + 14;
        ox = hit ? pill.x - mx : 0;
        oy = hit ? pill.y - my : 0;
        if (!hit) {
          pill.x = Math.max(pill.hw + 8, Math.min(cssW - pill.hw - 8, mx));
          pill.y = Math.max(pill.hh + 8, Math.min(cssH - pill.hh - 8, my));
        }
        pill.targetHw = 81;
        pill.targetHh = 26;
      }
      wrap.setPointerCapture(e.pointerId);
      wrap.style.cursor = "grabbing";
    };

    const onMove = (e: PointerEvent) => {
      if (!dragTarget) return;
      const r = wrap.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      if (dragTarget === "pill") {
        pill.x = Math.max(pill.hw + 8, Math.min(cssW - pill.hw - 8, mx + ox));
        pill.y = Math.max(pill.hh + 8, Math.min(cssH - pill.hh - 8, my + oy));
      } else {
        orb.x = Math.max(orb.r + 8, Math.min(cssW - orb.r - 8, mx + ox));
        orb.y = Math.max(orb.r + 8, Math.min(cssH - orb.r - 8, my + oy));
      }
    };

    const onUp = () => {
      dragTarget = null;
      pill.targetHw = 76;
      pill.targetHh = 28;
      wrap.style.cursor = "grab";
    };

    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    let rafId = 0;
    let visible = true;
    let tabVisible = typeof document === "undefined" ? true : document.visibilityState === "visible";
    const render = () => {
      if (!visible || !tabVisible) {
        rafId = 0;
        return;
      }
      const cur = paramsRef.current;
      pill.hw += (pill.targetHw - pill.hw) * 0.24;
      pill.hh += (pill.targetHh - pill.hh) * 0.24;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.uniform1i(loc.u_tex, 0);
      gl.uniform2f(loc.u_res, canvas.width, canvas.height);
      gl.uniform2f(loc.u_pillPos, pill.x * dpr, pill.y * dpr);
      gl.uniform2f(loc.u_pillHalf, pill.hw * dpr, pill.hh * dpr);
      gl.uniform2f(loc.u_orbPos, orb.x * dpr, orb.y * dpr);
      gl.uniform1f(loc.u_orbRad, orb.r * dpr);
      gl.uniform1f(loc.u_refract, cur.refract);
      gl.uniform1f(loc.u_disp, cur.dispersion);
      gl.uniform1f(loc.u_blur, cur.blur);
      gl.uniform1f(loc.u_bezel, cur.bezel * dpr);
      gl.uniform1f(loc.u_dark, cur.activeTheme === "obsidian" ? 1.0 : 0.0);
      gl.uniform1f(loc.u_mergeK, cur.merge ? 28.0 * dpr : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      const textColor = cur.activeTheme === "obsidian" ? "#F3EFE6" : "#1F1C18";
      if (pillLabelRef.current) {
        pillLabelRef.current.style.left = `${pill.x}px`;
        pillLabelRef.current.style.top = `${pill.y}px`;
        pillLabelRef.current.style.color = textColor;
      }
      if (orbLabelRef.current) {
        orbLabelRef.current.style.left = `${orb.x}px`;
        orbLabelRef.current.style.top = `${orb.y}px`;
        orbLabelRef.current.style.color = textColor;
      }

      rafId = requestAnimationFrame(render);
    };

    const syncRenderLoop = () => {
      if (visible && tabVisible) {
        if (!rafId) rafId = requestAnimationFrame(render);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
            syncRenderLoop();
          })
        : null;
    io?.observe(wrap);

    const onVisibility = () => {
      tabVisible = document.visibilityState === "visible";
      syncRenderLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    syncRenderLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      gl.deleteTexture(bgTex);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative w-full select-none touch-none overflow-hidden rounded-well border border-line",
        className
      )}
      style={{ height, cursor: "grab" }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        ref={pillLabelRef}
        className="pointer-events-none absolute flex items-center gap-2 text-xs font-medium tracking-tight whitespace-nowrap"
        style={{ transform: "translate(-50%, -50%)" }}
      >
        <span className="w-2 h-2 rounded-pill bg-accent" />
        <span>{pillLabel}</span>
      </div>
      <div
        ref={orbLabelRef}
        className="pointer-events-none absolute text-base font-medium"
        style={{ transform: "translate(-50%, -50%)" }}
      >
        {orbLabel}
      </div>
    </div>
  );
}
