"use client";

import * as React from "react";
import { PasswordInput, type PasswordInputProps, type PasswordStrength } from "./component";

export interface PasswordInputDemoProps {
  size?: PasswordInputProps["size"];
  showStrength?: boolean;
  showChecklist?: boolean;
  compact?: boolean;
}

export function PasswordInputDemo({
  size = "md",
  showStrength = true,
  showChecklist = true,
  compact = false,
}: PasswordInputDemoProps) {
  const inputId = React.useId();
  const [strength, setStrength] = React.useState<PasswordStrength | null>(null);
  const tooWeak = strength !== null && strength.level > 0 && strength.level < 3;

  return (
    <form
      className="w-full max-w-[320px] space-y-1.5"
      onSubmit={(event) => event.preventDefault()}
    >
      <label htmlFor={inputId} className="block text-xs font-medium text-fg">
        设置新密码
      </label>
      <PasswordInput
        id={inputId}
        name="password"
        placeholder="输入至少 8 个字符"
        size={size}
        showStrength={showStrength}
        showChecklist={showChecklist && !compact}
        invalid={tooWeak}
        onValueChange={(_, s) => setStrength(s)}
      />
      {!compact && (
        <p className="text-[11px] text-fg-muted">
          {tooWeak ? "强度未到「较强」，暂不能提交。" : "密码只保存在本地演示中，不会发送。"}
        </p>
      )}
    </form>
  );
}
