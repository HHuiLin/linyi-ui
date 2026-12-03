"use client";

import * as React from "react";
import { animate, motion, useReducedMotionConfig } from "motion/react";
import { ArrowLeft, ArrowRight, Home, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT, FADE_REDUCED_IN, PRESS_SCALE, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { useHoverCapable } from "@/lib/touch";

export type NotFoundVariant = "scramble" | "spotlight" | "terminal";

export interface NotFoundLink {
  label: string;
  href: string;
}

export interface NotFoundBlockProps {
  /** 风格：乱码落定、聚光灯、终端打字 */
  variant?: NotFoundVariant;
  /** 大号状态码 */
  code?: string;
  /** 标题 */
  title?: string;
  /** 一句说明 */
  description?: string;
  /** 主按钮链接 */
  homeHref?: string;
  /** 主按钮文字 */
  homeLabel?: string;
  /** 显示「返回上一页」；没有历史记录时自动隐藏 */
  showBack?: boolean;
  /** 搜索提交；不传时不显示搜索框 */
  onSearch?: (query: string) => void;
  /** 搜索框占位文字 */
  searchPlaceholder?: string;
  /** 常用入口 */
  links?: NotFoundLink[];
  /** 终端风格里打出的失败路径 */
  path?: string;
  className?: string;
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=?";

/* ───────────────────────── 乱码落定 ───────────────────────── */

function ScrambleCode({ code, reduce }: { code: string; reduce: boolean }) {
  const hover = useHoverCapable();
  const [chars, setChars] = React.useState<string[]>(() => Array.from(code));
  const [split, setSplit] = React.useState(false);

  React.useEffect(() => {
    const target = Array.from(code);
    if (reduce) {
      setChars(target);
      return;
    }
    const started = performance.now();
    const timer = window.setInterval(() => {
      const t = performance.now() - started;
      let done = true;
      setChars(
        target.map((ch, i) => {
          if (t >= 500 + i * 120) return ch;
          done = false;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
      );
      if (done) window.clearInterval(timer);
    }, 40);
    return () => window.clearInterval(timer);
  }, [code, reduce]);

  const offsets = chars.map((_, i) => (i - (chars.length - 1) / 2) * 10);

  return (
    <span
      aria-hidden
      onPointerEnter={() => hover && !reduce && setSplit(true)}
      onPointerLeave={() => setSplit(false)}
      className="inline-flex select-none font-mono text-[clamp(4.5rem,14vw,8.5rem)] font-semibold leading-none tracking-tight text-fg"
    >
      {chars.map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block w-[0.62em] text-center tabular-nums"
          animate={{ x: split ? offsets[i] : 0, rotate: split ? (i - 1) * 3 : 0 }}
          transition={SPRING_SNAPPY}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/* ───────────────────────── 聚光灯 ───────────────────────── */

function SpotlightCode({ code, reduce }: { code: string; reduce: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const hover = useHoverCapable();

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spot-x", "50%");
    el.style.setProperty("--spot-y", "50%");
    if (reduce) {
      el.style.setProperty("--spot-r", "120px");
      return;
    }
    // 触屏和键盘：光圈停在中间缓慢呼吸
    if (!hover) {
      const controls = animate(90, 150, {
        duration: 2.4,
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
        onUpdate: (r) => el.style.setProperty("--spot-r", `${r}px`),
      });
      return () => controls.stop();
    }
    el.style.setProperty("--spot-r", "130px");
    // 指针跟随：直接写样式，一阶平滑
    let frame = 0;
    let tx = 0.5;
    let ty = 0.5;
    let x = 0.5;
    let y = 0.5;
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.setProperty("--spot-x", `${x * 100}%`);
      el.style.setProperty("--spot-y", `${y * 100}%`);
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) frame = requestAnimationFrame(tick);
      else frame = 0;
    };
    const host = el.parentElement ?? el;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      tx = (event.clientX - rect.left) / Math.max(1, rect.width);
      ty = (event.clientY - rect.top) / Math.max(1, rect.height);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      tx = 0.5;
      ty = 0.5;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce, hover]);

  const mask = "radial-gradient(circle var(--spot-r, 120px) at var(--spot-x, 50%) var(--spot-y, 50%), black 0%, black 35%, transparent 100%)";

  return (
    <span
      ref={ref}
      aria-hidden
      className="relative inline-block select-none px-6 font-mono text-[clamp(4.5rem,14vw,8.5rem)] font-semibold leading-none tracking-tight"
    >
      <span className="text-fg-inverse/10">{code}</span>
      <span
        className="absolute inset-0 px-6 text-fg-inverse"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
      >
        {code}
      </span>
    </span>
  );
}

/* ───────────────────────── 终端 ───────────────────────── */

function TerminalCode({ code, title, path, reduce }: { code: string; title: string; path: string; reduce: boolean }) {
  const command = `cd ${path}`;
  const output = [`cd: 没有这个目录：${path}`, `HTTP ${code} ${title}`];
  const full = command.length;
  const [typed, setTyped] = React.useState(reduce ? full : 0);
  const [lines, setLines] = React.useState(reduce ? output.length : 0);

  React.useEffect(() => {
    if (reduce) {
      setTyped(full);
      setLines(output.length);
      return;
    }
    setTyped(0);
    setLines(0);
    let i = 0;
    let timer = window.setTimeout(function step() {
      i += 1;
      setTyped(i);
      if (i < full) timer = window.setTimeout(step, 35);
      else {
        timer = window.setTimeout(() => {
          setLines(1);
          timer = window.setTimeout(() => setLines(2), 260);
        }, 300);
      }
    }, 400);
    return () => window.clearTimeout(timer);
    // output 由 code、title、path 决定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, reduce, code, title, path]);

  const finished = lines >= output.length;

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-inverse text-left shadow-panel">
      <div aria-hidden className="flex items-center gap-1.5 border-b border-fg-inverse/10 px-3.5 py-2.5">
        <span className="size-2.5 rounded-full bg-danger/80" />
        <span className="size-2.5 rounded-full bg-warning/80" />
        <span className="size-2.5 rounded-full bg-success/80" />
        <span className="ml-2 font-mono text-[11px] text-fg-inverse/50">终端</span>
      </div>
      <p className="sr-only">
        {command}。{output.join("。")}
      </p>
      <div aria-hidden className="space-y-1 px-4 py-4 font-mono text-[13px] leading-6 text-fg-inverse/90">
        <p>
          <span className="text-success">$</span> {command.slice(0, typed)}
          {!finished && (
            <span className={cn("ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-fg-inverse/80", !reduce && "animate-[caret_1s_steps(1)_infinite]")} />
          )}
        </p>
        {output.slice(0, lines).map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={reduce ? FADE_REDUCED_IN : EASE_OUT}
            className={i === output.length - 1 ? "font-medium" : "text-fg-inverse/65"}
            style={i === output.length - 1 ? { color: "color-mix(in oklab, var(--status-danger) 55%, var(--fg-inverse))" } : undefined}
          >
            {line}
          </motion.p>
        ))}
        {finished && (
          <p>
            <span className="text-success">$</span>
            <span className={cn("ml-1.5 inline-block h-4 w-2 translate-y-0.5 bg-fg-inverse/80", !reduce && "animate-[caret_1s_steps(1)_infinite]")} />
          </p>
        )}
      </div>
      <style>{`@keyframes caret { 50% { opacity: 0 } }`}</style>
    </div>
  );
}

/* ───────────────────────── 主体 ───────────────────────── */

/**
 * 404 页面：大号状态码，三种风格可选，并给搜索框、回到首页和返回上一页三个出口。
 */
export function NotFoundBlock({
  variant = "scramble",
  code = "404",
  title = "页面不存在",
  description = "这一页可能改了地址，或者已经下线。可以搜一搜，或者回到首页。",
  homeHref = "/",
  homeLabel = "回到首页",
  showBack = true,
  onSearch,
  searchPlaceholder = "搜索本站",
  links = [],
  path = "/docs/旧页面",
  className,
}: NotFoundBlockProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [canGoBack, setCanGoBack] = React.useState(false);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    setCanGoBack(window.history.length > 1);
  }, []);

  const dark = variant === "spotlight";
  const pieces: React.ReactNode[] = [];

  const item = (key: string, node: React.ReactNode, index: number, total: number) => (
    <motion.div
      key={key}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? FADE_REDUCED_IN : { ...EASE_OUT, delay: 0.15 + staggerDelay(index, total, 0.06, 0.3) }}
    >
      {node}
    </motion.div>
  );

  pieces.push(
    <p key="desc" className={cn("mx-auto max-w-md text-sm leading-6", dark ? "text-fg-inverse/70" : "text-fg-secondary")}>
      {description}
    </p>
  );
  if (onSearch) {
    pieces.push(
      <form
        key="search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) onSearch(query.trim());
        }}
        className="mx-auto flex w-full max-w-sm items-center gap-2"
      >
        <label className="relative flex-1">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-3 text-sm text-fg outline-none placeholder:text-fg-muted focus-visible:border-accent-border focus-visible:ring-2 focus-visible:ring-accent/25"
          />
        </label>
        <button
          type="submit"
          aria-label="搜索"
          className="flex size-10 items-center justify-center rounded-full border border-line bg-surface text-fg-secondary outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </form>
    );
  }
  pieces.push(
    <div key="actions" className="flex flex-wrap items-center justify-center gap-2">
      <motion.a
        href={homeHref}
        whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg outline-none transition-colors hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2"
      >
        <Home className="size-4" aria-hidden />
        {homeLabel}
      </motion.a>
      {showBack && canGoBack && (
        <motion.button
          type="button"
          onClick={() => window.history.back()}
          whileTap={reduce ? undefined : { scale: PRESS_SCALE }}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-full border px-5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35",
            dark ? "border-fg-inverse/20 text-fg-inverse hover:bg-fg-inverse/10" : "border-line bg-surface text-fg hover:bg-surface-hover"
          )}
        >
          <ArrowLeft className="size-4" aria-hidden />
          返回上一页
        </motion.button>
      )}
    </div>
  );
  if (links.length) {
    pieces.push(
      <nav key="links" aria-label="常用入口" className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
        {links.map((link) => (
          <a
            key={`${link.label}-${link.href}`}
            href={link.href}
            className={cn(
              "rounded underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent/35",
              dark ? "text-fg-inverse/70 hover:text-fg-inverse" : "text-fg-muted hover:text-fg"
            )}
          >
            {link.label}
          </a>
        ))}
      </nav>
    );
  }

  return (
    <section
      data-slot="not-found-block"
      data-variant={variant}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-5 rounded-3xl px-6 py-14 text-center",
        dark ? "bg-inverse" : "bg-surface",
        className
      )}
    >
      {variant === "terminal" && <TerminalCode code={code} title={title} path={path} reduce={reduce} />}
      <h1 className="flex flex-col items-center gap-3">
        <span className="sr-only">
          {code} {title}
        </span>
        {variant === "scramble" && <ScrambleCode code={code} reduce={reduce} />}
        {variant === "spotlight" && <SpotlightCode code={code} reduce={reduce} />}
        <span aria-hidden className={cn("text-xl font-semibold", dark ? "text-fg-inverse" : "text-fg")}>
          {title}
        </span>
      </h1>
      {pieces.map((node, i) => item(String(i), node, i, pieces.length))}
    </section>
  );
}
