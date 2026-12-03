"use client";

import * as React from "react";
import { Check, Link2, Moon, Send, Sparkles, Sun } from "lucide-react";
import { ActionSwap, type ActionSwapAnimation, type ActionSwapItem } from "./component";

const COPY_ITEMS: ActionSwapItem[] = [
  { id: "idle", label: "复制链接", icon: <Link2 /> },
  { id: "done", label: "已复制", icon: <Check />, announcement: "链接已复制" },
];

const THEME_ITEMS: ActionSwapItem[] = [
  { id: "light", label: "浅色", icon: <Sun />, ariaLabel: "切换到深色" },
  { id: "dark", label: "深色", icon: <Moon />, ariaLabel: "切换到浅色" },
];

const INVITE_ITEMS: ActionSwapItem[] = [
  { id: "send", label: "发送邀请", icon: <Send /> },
  { id: "sent", label: "邀请已发出", icon: <Sparkles /> },
];

export interface ActionSwapDemoProps {
  animation?: ActionSwapAnimation;
  compact?: boolean;
}

export function ActionSwapDemo({ animation = "blur", compact = false }: ActionSwapDemoProps) {
  const [theme, setTheme] = React.useState("light");
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ActionSwap items={COPY_ITEMS} animation={animation} resetAfter={1600} />
      <ActionSwap items={THEME_ITEMS} value={theme} onValueChange={setTheme} animation={animation} size="icon" />
      {!compact ? <ActionSwap items={INVITE_ITEMS} animation={animation} variant="dark" resetAfter={2400} /> : null}
    </div>
  );
}
