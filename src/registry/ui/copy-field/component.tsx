"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { playSound } from "@/lib/sound";

/** 默认脱敏：保留前 4 位与后 4 位，中间用圆点代替 */
export function maskSecret(value: string) {
  if (value.length <= 10) return "•".repeat(Math.max(value.length, 6));
  return `${value.slice(0, 4)}${"•".repeat(Math.min(16, value.length - 8))}${value.slice(-4)}`;
}

async function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 受限环境下改用下面的兼容写法
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export const copyFieldVariants = cva(
  "flex w-full min-w-0 items-center gap-1 rounded-control border font-mono-num text-fg",
  {
    variants: {
      variant: {
        surface: "border-line bg-surface",
        well: "border-line-well bg-well",
        ink: "border-transparent bg-inverse text-fg-inverse",
      },
      size: {
        sm: "h-control-sm pl-2.5 pr-1 text-[11px]",
        md: "h-control-md pl-3 pr-1 text-xs",
        lg: "h-control-lg pl-3.5 pr-1.5 text-[13px]",
      },
    },
    defaultVariants: { variant: "surface", size: "md" },
  }
);

export interface CopyFieldProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onCopy" | "prefix">,
    VariantProps<typeof copyFieldVariants> {
  /** 要展示与复制的完整内容 */
  value: string;
  /** 读屏名称，如「API 密钥」 */
  label?: string;
  /** 行首前缀，如命令行的 `$` */
  prefix?: React.ReactNode;
  /** 显示脱敏切换按钮 */
  maskable?: boolean;
  /** 受控：是否脱敏 */
  masked?: boolean;
  defaultMasked?: boolean;
  onMaskedChange?: (masked: boolean) => void;
  /** 自定义脱敏规则 */
  mask?: (value: string) => string;
  /** 复制后回调，第二个参数表示是否成功 */
  onCopy?: (value: string, ok: boolean) => void;
  /** 复制成功态保留时长，默认 1600ms */
  resetDelay?: number;
  sound?: boolean;
}

export function CopyField({
  value,
  label = "内容",
  prefix,
  maskable = false,
  masked: maskedProp,
  defaultMasked,
  onMaskedChange,
  mask = maskSecret,
  onCopy,
  resetDelay = 1600,
  sound = true,
  variant,
  size,
  className,
  ...props
}: CopyFieldProps) {
  const [innerMasked, setInnerMasked] = React.useState(defaultMasked ?? maskable);
  const masked = maskedProp ?? innerMasked;
  const [status, setStatus] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const handleCopy = async () => {
    const ok = await writeClipboard(value);
    setStatus(ok ? "copied" : "failed");
    onCopy?.(value, ok);
    if (ok && sound) playSound("tap", { pitch: 1.2, volume: 0.35 });
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), resetDelay);
  };

  const toggleMask = () => {
    const next = !masked;
    if (maskedProp === undefined) setInnerMasked(next);
    onMaskedChange?.(next);
  };

  const iconBtn =
    "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] opacity-70 outline-none transition-[opacity,background-color] hover:opacity-100 hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)] focus-visible:ring-2 focus-visible:ring-accent focus-visible:opacity-100";

  return (
    <div
      role="group"
      data-slot="copy-field"
      data-variant={variant ?? "surface"}
      data-size={size ?? "md"}
      aria-label={label}
      className={cn(copyFieldVariants({ variant, size }), className)}
      {...props}
    >
      {prefix && (
        <span aria-hidden="true" className="shrink-0 select-none opacity-55">
          {prefix}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate" title={masked ? undefined : value}>
        {masked ? (
          <>
            <span aria-hidden="true">{mask(value)}</span>
            <span className="sr-only">已隐藏</span>
          </>
        ) : (
          value
        )}
      </span>
      {maskable && (
        <button type="button" className={iconBtn} aria-label={masked ? `显示${label}` : `隐藏${label}`} onClick={toggleMask}>
          {masked ? <Eye className="size-3.5" aria-hidden="true" /> : <EyeOff className="size-3.5" aria-hidden="true" />}
        </button>
      )}
      <button
        type="button"
        className={cn(iconBtn, status === "copied" && "text-success opacity-100", status === "failed" && "text-danger opacity-100")}
        aria-label={`复制${label}`}
        onClick={handleCopy}
      >
        {status === "copied" ? (
          <Check className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
      </button>
      <span role="status" className="sr-only">
        {status === "copied" ? `${label}已复制` : status === "failed" ? "复制失败，请手动选择内容" : ""}
      </span>
    </div>
  );
}
