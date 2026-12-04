"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export type FormattedInputMode = "phone" | "currency" | "card";

export interface FormattedPrefixOption {
  value: string;
  label: string;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const DEFAULT_PREFIXES: Record<FormattedInputMode, FormattedPrefixOption[]> = {
  phone: [
    { value: "+86", label: "+86" },
    { value: "+852", label: "+852" },
    { value: "+886", label: "+886" },
    { value: "+1", label: "+1" },
  ],
  currency: [
    { value: "CNY", label: "¥" },
    { value: "USD", label: "$" },
    { value: "EUR", label: "€" },
  ],
  card: [],
};

const DEFAULT_MAX: Record<FormattedInputMode, number> = { phone: 11, currency: 12, card: 19 };

/** 有效字符：数字，货币模式额外包含小数点 */
function isSignificant(mode: FormattedInputMode, ch: string) {
  return /\d/.test(ch) || (mode === "currency" && ch === ".");
}

/** 从任意输入中取出原始值 */
export function sanitizeFormatted(mode: FormattedInputMode, text: string, maxDigits = DEFAULT_MAX[mode], decimals = 2) {
  if (mode !== "currency") return text.replace(/\D/g, "").slice(0, maxDigits);
  let out = "";
  let seenDot = false;
  for (const ch of text) {
    if (ch === "." && !seenDot && decimals > 0) {
      seenDot = true;
      out += out === "" ? "0." : ".";
    } else if (/\d/.test(ch)) {
      out += ch;
    }
  }
  let [int = "", frac] = out.split(".");
  int = int.replace(/^0+(?=\d)/, "").slice(0, maxDigits);
  if (frac !== undefined) frac = frac.slice(0, decimals);
  return frac === undefined ? int : `${int}.${frac}`;
}

/** 原始值转展示值 */
export function formatValue(mode: FormattedInputMode, raw: string) {
  if (!raw) return "";
  if (mode === "phone") {
    const groups = [raw.slice(0, 3), raw.slice(3, 7), raw.slice(7)].filter(Boolean);
    return groups.join(" ");
  }
  if (mode === "card") return raw.replace(/(\d{4})(?=\d)/g, "$1 ");
  const [int, frac] = raw.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac === undefined ? grouped : `${grouped}.${frac}`;
}

function caretAfterSignificant(mode: FormattedInputMode, formatted: string, count: number) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (isSignificant(mode, formatted[i])) seen += 1;
    if (seen === count) return i + 1;
  }
  return formatted.length;
}

export const formattedInputVariants = cva(
  "flex w-full items-center rounded-control border text-fg transition-colors has-[:focus-visible]:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
  {
    variants: {
      variant: {
        surface: "border-line bg-surface hover:border-line-strong",
        well: "border-line-well bg-well hover:border-line-strong",
      },
      size: {
        sm: "h-control-sm text-xs",
        md: "h-control-md text-xs",
        lg: "h-control-lg text-sm",
      },
      invalid: {
        true: "border-danger hover:border-danger has-[:focus-visible]:border-danger has-[:focus-visible]:ring-danger/30",
        false: "",
      },
    },
    defaultVariants: { variant: "surface", size: "md", invalid: false },
  }
);

export interface FormattedInputProps
  extends Omit<
      React.ComponentPropsWithRef<"input">,
      "size" | "value" | "defaultValue" | "prefix" | "type" | "inputMode"
    >,
    VariantProps<typeof formattedInputVariants> {
  /** 格式化方式：手机号 3-4-4 分组、金额千分位、卡号四位一组 */
  mode?: FormattedInputMode;
  /** 受控原始值（不含分隔符） */
  value?: string;
  defaultValue?: string;
  /** 同时给出原始值与展示值 */
  onValueChange?: (raw: string, formatted: string) => void;
  /** 前缀选项（区号或币种）；传空数组则不显示 */
  prefixOptions?: FormattedPrefixOption[];
  prefix?: string;
  defaultPrefix?: string;
  onPrefixChange?: (prefix: string) => void;
  /** 前缀下拉的读屏名称 */
  prefixLabel?: string;
  /** 最多数字位数（货币模式为整数位） */
  maxDigits?: number;
  /** 货币小数位，默认 2 */
  decimals?: number;
  containerClassName?: string;
}

export function FormattedInput({
  mode = "phone",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onChange,
  onKeyDown,
  prefixOptions,
  prefix: prefixProp,
  defaultPrefix,
  onPrefixChange,
  prefixLabel,
  maxDigits,
  decimals = 2,
  variant,
  size,
  invalid,
  disabled,
  className,
  containerClassName,
  ref,
  ...props
}: FormattedInputProps) {
  const options = prefixOptions ?? DEFAULT_PREFIXES[mode];
  const max = maxDigits ?? DEFAULT_MAX[mode];

  const [innerRaw, setInnerRaw] = React.useState(() => sanitizeFormatted(mode, defaultValue, max, decimals));
  const raw = valueProp === undefined ? innerRaw : sanitizeFormatted(mode, valueProp, max, decimals);
  const formatted = formatValue(mode, raw);

  const [innerPrefix, setInnerPrefix] = React.useState(defaultPrefix ?? options[0]?.value ?? "");
  const prefix = prefixProp ?? innerPrefix;

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const pendingCaret = React.useRef<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = inputRef.current;
    if (el && pendingCaret.current !== null && document.activeElement === el) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  });

  const commit = (text: string, significantBeforeCaret: number) => {
    const nextRaw = sanitizeFormatted(mode, text, max, decimals);
    const nextFormatted = formatValue(mode, nextRaw);
    pendingCaret.current = caretAfterSignificant(mode, nextFormatted, significantBeforeCaret);
    if (valueProp === undefined) setInnerRaw(nextRaw);
    if (nextRaw !== raw) onValueChange?.(nextRaw, nextFormatted);
    else if (inputRef.current) {
      // 原始值没变（例如输入了字母），React 不会重渲染，这里直接复位文本与光标
      inputRef.current.value = nextFormatted;
      inputRef.current.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  };

  const countSignificant = (text: string) => [...text].filter((ch) => isSignificant(mode, ch)).length;

  return (
    <div
      data-slot="formatted-input"
      data-variant={variant ?? "surface"}
      data-size={size ?? "md"}
      data-invalid={invalid ? "true" : undefined}
      className={cn("ui-focus-within ui-invalid-ring", formattedInputVariants({ variant, size, invalid }), containerClassName)}
    >
      {options.length > 0 && (
        <span className="relative flex h-full shrink-0 items-center border-r border-line">
          <select
            aria-label={prefixLabel ?? (mode === "currency" ? "币种" : "区号")}
            value={prefix}
            disabled={disabled}
            onChange={(event) => {
              if (prefixProp === undefined) setInnerPrefix(event.target.value);
              onPrefixChange?.(event.target.value);
            }}
            className="h-full cursor-pointer appearance-none bg-transparent pr-6 pl-2.5 font-mono-num text-fg-secondary outline-none focus-visible:text-fg disabled:cursor-not-allowed"
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-1.5 size-3 text-fg-muted" />
        </span>
      )}
      <input
        ref={(el) => {
          inputRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        type="text"
        inputMode={mode === "currency" ? "decimal" : "numeric"}
        autoComplete={mode === "phone" ? "tel-national" : mode === "card" ? "cc-number" : "off"}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        value={formatted}
        onChange={(event) => {
          onChange?.(event);
          const el = event.target;
          const caret = el.selectionStart ?? el.value.length;
          commit(el.value, countSignificant(el.value.slice(0, caret)));
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== "Backspace") return;
          const el = event.currentTarget;
          const start = el.selectionStart ?? 0;
          if (start !== el.selectionEnd || start === 0) return;
          // 光标前是分隔符时，跳过分隔符删掉前一位有效字符
          if (isSignificant(mode, el.value[start - 1])) return;
          let j = start - 2;
          while (j >= 0 && !isSignificant(mode, el.value[j])) j -= 1;
          event.preventDefault();
          if (j < 0) return;
          const text = el.value.slice(0, j) + el.value.slice(j + 1);
          commit(text, countSignificant(el.value.slice(0, j)));
        }}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent px-3 font-mono-num tabular-nums outline-none placeholder:font-sans placeholder:text-fg-muted disabled:cursor-not-allowed",
          mode === "currency" && "text-right",
          className
        )}
        {...props}
      />
    </div>
  );
}
