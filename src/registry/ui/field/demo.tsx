"use client";

import { useState } from "react";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  Form,
  type FieldControlProps,
  type FormProps,
} from "./component";

export interface FieldDemoProps {
  variant?: FieldControlProps["variant"];
  validationMode?: FormProps["validationMode"];
  disabled?: boolean;
  compact?: boolean;
}

export function FieldDemo({
  variant = "surface",
  validationMode = "onBlur",
  disabled = false,
  compact = false,
}: FieldDemoProps) {
  const [errors, setErrors] = useState<Record<string, string | string[]>>({});
  const [submitted, setSubmitted] = useState<string | null>(null);

  if (compact) {
    return (
      <div className="w-full max-w-[230px]">
        <Field name="workspace" invalid>
          <FieldLabel required>空间标识</FieldLabel>
          <FieldControl
            size="sm"
            defaultValue="linyi_space"
            placeholder="仅限小写字母与连字符"
          />
          <FieldError match>仅支持小写字母、数字与连字符</FieldError>
        </Field>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm">
      <Form
        validationMode={validationMode}
        errors={errors}
        onChange={() => {
          if (Object.keys(errors).length > 0) setErrors({});
        }}
        onFormSubmit={(values) => {
          const slug = String(values.slug ?? "").trim();
          const email = String(values.email ?? "").trim();
          const nextErrors: Record<string, string> = {};

          if (!/^[a-z0-9-]+$/.test(slug)) {
            nextErrors.slug = "标识仅允许包含小写字母、数字与连字符。";
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nextErrors.email = "请输入有效的联系邮箱地址。";
          }

          if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            setSubmitted(null);
            return;
          }

          setErrors({});
          setSubmitted(`已保存空间「${slug}」并绑定通知邮箱 ${email}`);
        }}
        className="rounded-well border border-line bg-surface p-4"
      >
        <Field name="slug" disabled={disabled}>
          <FieldLabel required>项目标识</FieldLabel>
          <FieldControl
            variant={variant}
            required
            defaultValue="linyi-studio"
            placeholder="例如 linyi-studio"
          />
          <FieldDescription>
            用于生成唯一访问路径，仅支持小写字母、数字与连字符。
          </FieldDescription>
          <FieldError match="valueMissing">请填写项目标识。</FieldError>
          <FieldError />
        </Field>

        <Field name="email" disabled={disabled}>
          <FieldLabel required>通知邮箱</FieldLabel>
          <FieldControl
            variant={variant}
            type="email"
            required
            defaultValue="team@linyiui.cn"
            placeholder="name@example.com"
          />
          <FieldError match="valueMissing">请填写通知邮箱。</FieldError>
          <FieldError match="typeMismatch">邮箱格式不正确。</FieldError>
          <FieldError />
        </Field>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={disabled}
            className="ui-btn ui-btn-solid h-control-sm rounded-[8px] px-3.5 text-xs"
          >
            提交校验
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setErrors({ slug: "该标识已被占用，请更换其它名称。" });
              setSubmitted(null);
            }}
            className="ui-btn ui-btn-ghost h-control-sm rounded-[8px] px-2.5 text-xs"
          >
            模拟外部错误
          </button>
        </div>

        {submitted && (
          <p
            className="rounded-control border border-success-border bg-success-soft px-3 py-2 text-[11px] text-success"
            role="status"
          >
            {submitted}
          </p>
        )}
      </Form>
    </div>
  );
}
