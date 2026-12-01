"use client";

import { DeviceMockup, type DeviceMockupProps } from "./component";

export interface DeviceMockupDemoProps {
  variant?: DeviceMockupProps["variant"];
  compact?: boolean;
}

function SampleScreen({ narrow = false }: { narrow?: boolean }) {
  return (
    <div className="space-y-3 p-4">
      <div className="h-3 w-24 rounded-pill bg-line-strong" />
      <div className="h-6 w-3/4 rounded-[6px] bg-fg/80" />
      <div className="h-3 w-full rounded-pill bg-line" />
      <div className="h-3 w-5/6 rounded-pill bg-line" />
      <div className={narrow ? "grid gap-2" : "grid grid-cols-3 gap-2"}>
        {["本周访问", "转化率", "留存"].map((t, i) => (
          <div key={t} className="rounded-well border border-line bg-well p-2.5">
            <span className="text-[10px] text-fg-muted">{t}</span>
            <span className="block font-mono-num text-sm text-fg">{["12,480", "4.2%", "61%"][i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DeviceMockupDemo({ variant = "browser", compact = false }: DeviceMockupDemoProps) {
  if (variant === "terminal") {
    return (
      <DeviceMockup variant="terminal" title="linyi-ui — zsh" className="max-w-[460px]">
        <p>
          <span className="opacity-50">$</span> npx shadcn@latest add @linyi-ui/device-mockup
        </p>
        <p className="opacity-60">✓ 写入 components/linyi/device-mockup.tsx</p>
        {!compact && <p className="opacity-60">✓ 依赖已满足：class-variance-authority、lucide-react</p>}
      </DeviceMockup>
    );
  }
  if (variant === "mobile") {
    return (
      <DeviceMockup variant="mobile" label="手机端数据概览" className={compact ? "w-[200px]" : undefined}>
        <SampleScreen narrow />
      </DeviceMockup>
    );
  }
  return (
    <DeviceMockup url="linyiui.cn/dashboard" className="max-w-[560px]">
      <SampleScreen narrow={compact} />
    </DeviceMockup>
  );
}
