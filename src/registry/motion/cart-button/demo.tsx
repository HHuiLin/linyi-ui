"use client";

import * as React from "react";
import { CartButton } from "./component";

export interface CartButtonDemoProps {
  tone?: "accent" | "ink";
  fullWidth?: boolean;
  compact?: boolean;
}

export function CartButtonDemo({
  tone = "accent",
  fullWidth = false,
  compact = false,
}: CartButtonDemoProps) {
  return (
    <div
      className={
        fullWidth
          ? "flex w-full max-w-[220px] flex-col items-center justify-center gap-3"
          : "flex flex-wrap items-center justify-center gap-3"
      }
    >
      <CartButton tone={tone} fullWidth={fullWidth} max={9} />
      {!compact && !fullWidth ? (
        <CartButton
          defaultQuantity={2}
          tone={tone === "accent" ? "ink" : "accent"}
          max={9}
        />
      ) : null}
    </div>
  );
}
