"use client";

import * as React from "react";
import qrcode from "qrcode-generator";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export type QrCodeLevel = "L" | "M" | "Q" | "H";
export type QrCodeAnimation = "ripple" | "scan";

export interface QrCodeProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 要编码的内容，支持中文 */
  value: string;
  /** 边长，单位像素 */
  size?: number;
  /** 纠错等级：L 约 7%、M 约 15%、Q 约 25%、H 约 30% */
  level?: QrCodeLevel;
  /** 是否显示。由 false 变成 true 时画出，反之收回 */
  shown?: boolean;
  /** 画出的方式：ripple 从中心一圈圈出现，scan 一条亮线从上往下扫过 */
  animation?: QrCodeAnimation;
  /** 三个定位角的颜色：ink 跟随墨色，seal 用朱砂 */
  finderTone?: "ink" | "seal";
  /** 四周留白，单位是模块数 */
  quietZone?: number;
  /** 读屏名称。默认不念出编码内容，避免把配对口令之类读出来 */
  label?: string;
  /** 改变这个值会重播一次画出 */
  replayKey?: React.Key;
  /** 内容为空时的说明 */
  emptyText?: string;
  /** 内容过长、编码失败时的说明 */
  errorText?: string;
}

/** 转成 UTF-8 字节串：编码库按单字节读字符，中文要先拆成字节 */
function toByteString(value: string) {
  let out = "";
  for (const byte of new TextEncoder().encode(value)) out += String.fromCharCode(byte);
  return out;
}

function encode(value: string, level: QrCodeLevel) {
  const code = qrcode(0, level);
  code.addData(toByteString(value), "Byte");
  code.make();
  const count = code.getModuleCount();
  const rows: boolean[][] = [];
  for (let r = 0; r < count; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < count; c += 1) row.push(code.isDark(r, c));
    rows.push(row);
  }
  return rows;
}

/** 三个定位角各占 7×7，单独画成圆角框 */
function inFinder(r: number, c: number, count: number) {
  const near = (v: number) => v < 7;
  const far = (v: number) => v >= count - 7;
  return (near(r) && near(c)) || (near(r) && far(c)) || (far(r) && near(c));
}

/** 固定的小抖动，同一位置每次都一样，服务端和浏览器输出一致 */
function jitter(r: number, c: number) {
  const n = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const SPREAD = 620;
const PIECE = 380;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * 动态二维码：编码真实内容，用 SVG 画出圆点模块与三个圆角定位框。
 * 模块按离起点的距离错开出现，收回时按 1.6 倍速度倒放；动画全部交给 CSS 过渡，不逐帧重画。
 */
export function QrCode({
  value,
  size = 184,
  level = "M",
  shown = true,
  animation = "ripple",
  finderTone = "ink",
  quietZone = 2,
  label = "二维码",
  replayKey,
  emptyText = "没有可编码的内容",
  errorText = "内容太长，无法生成二维码",
  className,
  style,
  ...props
}: QrCodeProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [visible, setVisible] = React.useState(false);
  const [run, setRun] = React.useState(0);

  const result = React.useMemo(() => {
    if (!value) return { kind: "empty" as const };
    try {
      return { kind: "ok" as const, rows: encode(value, level) };
    } catch {
      return { kind: "error" as const };
    }
  }, [value, level]);

  // 先挂上隐藏态，下一帧再切到目标，过渡才会跑；重播时先收起再画
  React.useEffect(() => {
    setVisible(false);
    if (!shown) return;
    const raf = requestAnimationFrame(() => {
      setVisible(true);
      setRun((n) => n + 1);
    });
    return () => cancelAnimationFrame(raf);
  }, [shown, replayKey, value, level]);

  const frame = cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-well border border-line",
    "bg-[var(--qr-paper,#F9F7F1)] text-[var(--qr-ink,#1A1815)]", // verify-registry: allow-hex（扫码需要稳定的浅底深墨，两种主题都一样）
    className
  );

  if (result.kind !== "ok") {
    return (
      <div className={frame} style={{ width: size, height: size, ...style }} {...props}>
        <p role="status" className="px-4 text-center text-xs leading-relaxed text-fg-muted">
          {result.kind === "empty" ? emptyText : errorText}
        </p>
      </div>
    );
  }

  const rows = result.rows;
  const count = rows.length;
  const total = count + quietZone * 2;
  const center = (count - 1) / 2;
  const maxDistance = Math.hypot(center, center);
  const finderColor = finderTone === "seal" ? "var(--qr-seal, var(--seal-ink))" : "currentColor";

  const delayOf = (r: number, c: number) => {
    const order = animation === "scan" ? r / (count - 1) : Math.hypot(r - center, c - center) / maxDistance;
    return order * SPREAD + jitter(r, c) * 60;
  };

  /** 每个模块的过渡：显示时按顺序出现；收回时倒过来、更快 */
  const pieceStyle = (delay: number, dropY: number): React.CSSProperties => {
    if (reduceMotion) {
      return { opacity: visible ? 1 : 0, transition: "opacity 200ms linear" };
    }
    const wait = visible ? delay : (SPREAD + 60 - delay) / 1.6;
    const length = visible ? PIECE : PIECE / 1.6;
    return {
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : animation === "scan" ? `translateY(${-dropY}px) scale(0.6)` : "scale(0.2)",
      transformBox: "fill-box",
      transformOrigin: "center",
      transition: `opacity ${length * 0.7}ms linear ${wait}ms, transform ${length}ms ${EASE} ${wait}ms`,
    };
  };

  const dots: React.ReactNode[] = [];
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (!rows[r][c] || inFinder(r, c, count)) continue;
      dots.push(
        <rect
          key={`${r}-${c}`}
          x={c + quietZone + 0.08}
          y={r + quietZone + 0.08}
          width={0.84}
          height={0.84}
          rx={0.36}
          style={pieceStyle(delayOf(r, c), 1.6)}
        />
      );
    }
  }

  const finders = [
    [0, 0],
    [0, count - 7],
    [count - 7, 0],
  ].map(([r, c]) => {
    const x = c + quietZone;
    const y = r + quietZone;
    return (
      <g key={`${r}-${c}`} fill={finderColor} style={pieceStyle(delayOf(r + 3, c + 3), 1.6)}>
        <path
          fillRule="evenodd"
          d={`M${x + 1.6} ${y}h3.8a1.6 1.6 0 0 1 1.6 1.6v3.8a1.6 1.6 0 0 1-1.6 1.6h-3.8a1.6 1.6 0 0 1-1.6-1.6v-3.8a1.6 1.6 0 0 1 1.6-1.6Zm0.2 1h3.4a0.8 0.8 0 0 1 0.8 0.8v3.4a0.8 0.8 0 0 1-0.8 0.8h-3.4a0.8 0.8 0 0 1-0.8-0.8v-3.4a0.8 0.8 0 0 1 0.8-0.8Z`}
        />
        <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.9} />
      </g>
    );
  });

  return (
    <div className={frame} style={{ width: size, height: size, ...style }} {...props}>
      <svg
        role="img"
        aria-label={label}
        aria-hidden={visible ? undefined : true}
        viewBox={`0 0 ${total} ${total}`}
        width={size}
        height={size}
        shapeRendering="geometricPrecision"
        className="block"
      >
        <g fill="currentColor">{dots}</g>
        {finders}
        {animation === "scan" && !reduceMotion && visible && (
          <motion.rect
            key={run}
            aria-hidden="true"
            x={0}
            width={total}
            height={1.4}
            rx={0.7}
            className="fill-accent"
            initial={{ y: quietZone - 1, opacity: 0 }}
            animate={{ y: total - quietZone, opacity: [0, 0.55, 0.55, 0] }}
            transition={{ duration: (SPREAD + PIECE) / 1000, ease: "linear", opacity: { times: [0, 0.1, 0.85, 1], duration: (SPREAD + PIECE) / 1000 } }}
          />
        )}
      </svg>
    </div>
  );
}
