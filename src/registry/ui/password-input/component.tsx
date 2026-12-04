"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Eye, EyeOff, Minus } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export const DEFAULT_PASSWORD_RULES: PasswordRule[] = [
  { id: "length", label: "至少 8 个字符", test: (v) => v.length >= 8 },
  { id: "case", label: "同时包含大写和小写字母", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "digit", label: "包含数字", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "包含符号", test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];

export interface PasswordStrength {
  /** 0 表示未输入，1–4 对应四档强度 */
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
  passed: string[];
}

const DEFAULT_LABELS: [string, string, string, string] = ["弱", "一般", "较强", "强"];

export function getPasswordStrength(
  value: string,
  rules: PasswordRule[] = DEFAULT_PASSWORD_RULES,
  labels: [string, string, string, string] = DEFAULT_LABELS
): PasswordStrength {
  const passed = rules.filter((r) => r.test(value)).map((r) => r.id);
  if (!value) return { level: 0, label: "", passed };
  const ratio = rules.length ? passed.length / rules.length : 1;
  const level = Math.max(1, Math.ceil(ratio * 4)) as PasswordStrength["level"];
  return { level, label: labels[level - 1], passed };
}

const LEVEL_BAR: Record<number, string> = {
  1: "bg-danger",
  2: "bg-warning",
  3: "bg-info",
  4: "bg-success",
};

const LEVEL_TEXT: Record<number, string> = {
  1: "text-danger",
  2: "text-warning",
  3: "text-info",
  4: "text-success",
};

export const passwordInputVariants = cva(
  "flex w-full items-center gap-1.5 rounded-control border text-fg transition-colors has-[:focus-visible]:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
  {
    variants: {
      variant: {
        surface: "border-line bg-surface hover:border-line-strong",
        well: "border-line-well bg-well hover:border-line-strong",
      },
      size: {
        sm: "h-control-sm pl-2.5 pr-1 text-xs",
        md: "h-control-md pl-3 pr-1 text-xs",
        lg: "h-control-lg pl-3.5 pr-1.5 text-sm",
      },
      invalid: {
        true: "border-danger hover:border-danger has-[:focus-visible]:border-danger has-[:focus-visible]:ring-danger/30",
        false: "",
      },
    },
    defaultVariants: { variant: "surface", size: "md", invalid: false },
  }
);

export interface PasswordInputProps
  extends Omit<React.ComponentPropsWithRef<"input">, "type" | "size" | "value" | "defaultValue">,
    VariantProps<typeof passwordInputVariants> {
  /** 受控值 */
  value?: string;
  defaultValue?: string;
  /** 值变化时回调，同时给出当前强度 */
  onValueChange?: (value: string, strength: PasswordStrength) => void;
  /** 校验规则，通过的条数决定强度档位 */
  rules?: PasswordRule[];
  /** 四档强度的文字 */
  strengthLabels?: [string, string, string, string];
  /** 显示四段强度条，默认显示 */
  showStrength?: boolean;
  /** 显示规则清单，默认显示 */
  showChecklist?: boolean;
  /** 受控：是否以明文显示 */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  containerClassName?: string;
}

export function PasswordInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onChange,
  rules = DEFAULT_PASSWORD_RULES,
  strengthLabels = DEFAULT_LABELS,
  showStrength = true,
  showChecklist = true,
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  variant,
  size,
  invalid,
  disabled,
  className,
  containerClassName,
  id: idProp,
  "aria-describedby": describedByProp,
  ...props
}: PasswordInputProps) {
  const autoId = React.useId();
  const id = idProp ?? `${autoId}-input`;
  const strengthId = `${autoId}-strength`;
  const checklistId = `${autoId}-rules`;

  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const value = valueProp ?? innerValue;
  const [innerVisible, setInnerVisible] = React.useState(defaultVisible);
  const visible = visibleProp ?? innerVisible;

  const strength = React.useMemo(
    () => getPasswordStrength(value, rules, strengthLabels),
    [rules, strengthLabels, value]
  );

  const describedBy = [
    describedByProp,
    showStrength ? strengthId : null,
    showChecklist ? checklistId : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  const toggleVisible = () => {
    const next = !visible;
    if (visibleProp === undefined) setInnerVisible(next);
    onVisibleChange?.(next);
  };

  return (
    <div
      data-slot="password-input"
      data-variant={variant ?? "surface"}
      data-size={size ?? "md"}
      className={cn("w-full space-y-2", className)}
    >
      <div
        data-slot="password-input-control"
        data-invalid={invalid ? "true" : undefined}
        className={cn("ui-focus-within ui-invalid-ring", passwordInputVariants({ variant, size, invalid }), containerClassName)}
      >
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          spellCheck={false}
          autoCapitalize="off"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          value={value}
          onChange={(event) => {
            onChange?.(event);
            const next = event.target.value;
            if (valueProp === undefined) setInnerValue(next);
            onValueChange?.(next, getPasswordStrength(next, rules, strengthLabels));
          }}
          className="h-full min-w-0 flex-1 bg-transparent font-mono-num tracking-wide outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-fg-muted disabled:cursor-not-allowed"
          {...props}
        />
        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? "隐藏密码" : "显示密码"}
          aria-controls={id}
          onClick={toggleVisible}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-fg-muted outline-none transition-colors hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed"
        >
          {visible ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
        </button>
      </div>

      {showStrength && (
        <div className="flex items-center gap-2">
          <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span key={step} className="h-1 overflow-hidden rounded-pill bg-well">
                <span
                  className={cn(
                    "block h-full w-full origin-left rounded-pill transition-transform duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                    LEVEL_BAR[strength.level] ?? "bg-line-strong"
                  )}
                  style={{ transform: `scaleX(${strength.level >= step ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>
          <span
            id={strengthId}
            aria-live="polite"
            className={cn("min-w-[4.5em] text-right text-[11px]", LEVEL_TEXT[strength.level] ?? "text-fg-muted")}
          >
            {strength.level ? `强度：${strength.label}` : "未输入"}
          </span>
        </div>
      )}

      {showChecklist && rules.length > 0 && (
        <ul id={checklistId} className="grid gap-1 sm:grid-cols-2">
          {rules.map((rule) => {
            const ok = strength.passed.includes(rule.id);
            return (
              <li
                key={rule.id}
                data-passed={ok}
                className={cn(
                  "flex items-center gap-1.5 text-[11px] transition-colors",
                  ok ? "text-fg" : "text-fg-muted"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-3.5 shrink-0 items-center justify-center rounded-pill border transition-colors",
                    ok ? "border-success-border bg-success-soft text-success" : "border-line"
                  )}
                >
                  {ok ? <Check className="size-2.5" /> : <Minus className="size-2.5" />}
                </span>
                <span>
                  {rule.label}
                  <span className="sr-only">{ok ? "，已满足" : "，未满足"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
