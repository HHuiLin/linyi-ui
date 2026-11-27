"use client";

import React from "react";

interface LiquidSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  id?: string;
  disabled?: boolean;
}

/**
 * Accessible Linyi UI elastic liquid switch.
 * Uses native button with role="switch" and aria-checked for UX, DX, and AX consistency.
 */
export function LiquidSwitch({
  checked,
  onCheckedChange,
  label,
  id,
  disabled = false,
}: LiquidSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-on={String(checked)}
      onClick={() => onCheckedChange(!checked)}
      className="lg-switch disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <span className="lg-switch-thumb" aria-hidden="true" />
    </button>
  );
}
