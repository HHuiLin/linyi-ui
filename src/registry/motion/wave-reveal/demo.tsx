"use client";

import * as React from "react";
import { Check, Send } from "lucide-react";
import { WaveReveal } from "./component";

export interface WaveRevealDemoProps {
  duration?: number;
  amplitude?: number;
  compact?: boolean;
}

export function WaveRevealDemo({ duration = 900, amplitude = 10, compact = false }: WaveRevealDemoProps) {
  const [sent, setSent] = React.useState(false);
  const [name, setName] = React.useState("沈砚秋");
  const trigger = React.useRef<HTMLElement | null>(null);
  const inputId = React.useId();

  return (
    <WaveReveal
      revealed={sent}
      origin={trigger}
      duration={duration}
      amplitude={amplitude}
      announcement={`已向${name || "协作者"}发出邀请`}
      className={compact ? "w-full max-w-[260px] rounded-well border border-line" : "w-full max-w-sm rounded-panel border border-line shadow-panel"}
      next={
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-accent px-6 py-8 text-center text-accent-fg">
          <span className="grid size-10 place-items-center rounded-pill bg-[color-mix(in_oklab,currentColor_18%,transparent)]">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-kai text-lg">邀请已发出</p>
            {!compact && <p className="mt-1 text-xs opacity-80">{name || "协作者"}接受后会出现在成员列表里。</p>}
          </div>
          <button
            type="button"
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setSent(false);
            }}
            className="rounded-pill border border-current/40 px-3 py-1.5 text-xs transition-colors hover:bg-[color-mix(in_oklab,currentColor_14%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            再邀请一位
          </button>
        </div>
      }
    >
      <form
        className="flex flex-col gap-3 bg-surface p-5"
        onSubmit={(event) => {
          event.preventDefault();
          trigger.current = event.currentTarget.querySelector("button[type=submit]");
          setSent(true);
        }}
      >
        <div>
          <p className="text-sm font-medium text-fg">邀请协作者</p>
          {!compact && <p className="mt-0.5 text-xs text-fg-secondary">对方会收到一封站内信，可以查看和评论这份文档。</p>}
        </div>
        <label htmlFor={inputId} className="text-xs text-fg-secondary">
          名字
        </label>
        <input
          id={inputId}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="-mt-2 h-9 rounded-well border border-line bg-well px-3 text-sm text-fg outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center gap-1.5 self-end rounded-pill bg-accent px-4 text-sm text-accent-fg transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Send className="size-3.5" aria-hidden="true" />
          发送邀请
        </button>
      </form>
    </WaveReveal>
  );
}
