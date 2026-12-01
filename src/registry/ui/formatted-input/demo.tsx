"use client";

import * as React from "react";
import { FormattedInput, formatValue, type FormattedInputMode, type FormattedInputProps } from "./component";

export interface FormattedInputDemoProps {
  mode?: FormattedInputMode;
  size?: FormattedInputProps["size"];
  compact?: boolean;
}

const COPY: Record<FormattedInputMode, { label: string; placeholder: string; sample: string }> = {
  phone: { label: "手机号", placeholder: "138 0013 8000", sample: "13800138000" },
  currency: { label: "报销金额", placeholder: "0.00", sample: "12800.5" },
  card: { label: "银行卡号", placeholder: "0000 0000 0000 0000", sample: "" },
};

export function FormattedInputDemo(props: FormattedInputDemoProps) {
  // 切换格式时整体重置演示状态
  return <FormattedInputDemoInner key={props.mode ?? "phone"} {...props} />;
}

function FormattedInputDemoInner({ mode = "phone", size = "md", compact = false }: FormattedInputDemoProps) {
  const id = React.useId();
  const [raw, setRaw] = React.useState(COPY[mode].sample);
  const [shown, setShown] = React.useState(() => formatValue(mode, COPY[mode].sample));
  const [prefix, setPrefix] = React.useState("");
  const copy = COPY[mode];

  return (
    <div className="w-full max-w-[300px] space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-fg">
        {copy.label}
      </label>
      <FormattedInput
        id={id}
        mode={mode}
        size={size}
        placeholder={copy.placeholder}
        defaultValue={copy.sample}
        onValueChange={(nextRaw, formatted) => {
          setRaw(nextRaw);
          setShown(formatted);
        }}
        onPrefixChange={setPrefix}
      />
      {!compact && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 font-mono-num text-[10px] text-fg-muted">
          <dt>原始值</dt>
          <dd className="truncate text-fg-secondary">{raw || "—"}</dd>
          <dt>展示值</dt>
          <dd className="truncate text-fg-secondary">{shown || "输入后显示"}</dd>
          {mode !== "card" && (
            <>
              <dt>前缀</dt>
              <dd className="text-fg-secondary">{prefix || "默认"}</dd>
            </>
          )}
        </dl>
      )}
    </div>
  );
}
