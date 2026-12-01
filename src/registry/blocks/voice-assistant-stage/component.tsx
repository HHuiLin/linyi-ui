"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { VoiceOrb, type VoiceOrbState } from "@/registry/agents/voice-orb/component";

export type VoiceStageStatus = VoiceOrbState;

export interface TranscriptLine {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** 尚未说完的一句 */
  partial?: boolean;
}

export interface VoiceDevice {
  id: string;
  label: string;
}

export interface VoiceAssistantStageProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  /** 受控：待命、聆听、整理、说话 */
  status?: VoiceStageStatus;
  defaultStatus?: VoiceStageStatus;
  onStatusChange?: (status: VoiceStageStatus) => void;
  lines?: TranscriptLine[];
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  devices?: VoiceDevice[];
  deviceId?: string;
  defaultDeviceId?: string;
  onDeviceChange?: (id: string) => void;
  /** 说话或整理时打断 */
  onInterrupt?: () => void;
}

const STATUS_LABEL: Record<VoiceStageStatus, string> = {
  idle: "待命",
  listening: "正在聆听",
  thinking: "正在整理",
  speaking: "正在说话",
};

/**
 * 实时语音舞台：语音球、流式转写、静音、打断和输入设备切换。
 * 组件不打开麦克风，状态与转写由外部传入。
 */
export function VoiceAssistantStage({
  status: statusProp,
  defaultStatus = "idle",
  onStatusChange,
  lines = [],
  muted: mutedProp,
  defaultMuted = false,
  onMutedChange,
  devices = [],
  deviceId: deviceProp,
  defaultDeviceId,
  onDeviceChange,
  onInterrupt,
  className,
  ...props
}: VoiceAssistantStageProps) {
  const [innerStatus, setInnerStatus] = React.useState(defaultStatus);
  const status = statusProp ?? innerStatus;
  const [innerMuted, setInnerMuted] = React.useState(defaultMuted);
  const muted = mutedProp ?? innerMuted;
  const [innerDevice, setInnerDevice] = React.useState(defaultDeviceId ?? devices[0]?.id ?? "");
  const deviceId = deviceProp ?? innerDevice;
  const orbState: VoiceStageStatus = muted ? "idle" : status;
  const canInterrupt = !muted && (status === "speaking" || status === "thinking");

  const setStatus = (next: VoiceStageStatus) => {
    if (statusProp === undefined) setInnerStatus(next);
    onStatusChange?.(next);
  };

  const setMuted = (next: boolean) => {
    if (mutedProp === undefined) setInnerMuted(next);
    onMutedChange?.(next);
  };

  return (
    <section className={cn("mx-auto flex min-w-0 max-w-xl flex-col items-center gap-4", className)} {...props}>
      <VoiceOrb state={orbState} size="lg" onStateChange={muted ? undefined : setStatus} />
      <p role="status" className="text-sm text-fg">
        {muted ? "已静音" : STATUS_LABEL[status]}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className="ui-btn ui-btn-default h-8 px-3 text-xs"
          aria-pressed={muted}
          onClick={() => setMuted(!muted)}
        >
          {muted ? "取消静音" : "静音"}
        </button>
        <button type="button" className="ui-btn ui-btn-default h-8 px-3 text-xs" disabled={!canInterrupt} onClick={onInterrupt}>
          打断
        </button>
        {devices.length > 0 && (
          <label className="flex items-center gap-2 text-xs text-fg-secondary">
            输入设备
            <select
              value={deviceId}
              onChange={(event) => {
                const next = event.target.value;
                if (deviceProp === undefined) setInnerDevice(next);
                onDeviceChange?.(next);
              }}
              className="h-8 rounded-control border border-line bg-surface px-2 text-xs text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="w-full min-w-0 rounded-panel border border-line bg-surface" tabIndex={0} aria-label="转写">
        <ul aria-live="polite" className="max-h-52 space-y-2 overflow-y-auto p-3">
          {lines.length === 0 && <li className="text-center text-xs text-fg-muted">还没有转写</li>}
          {lines.map((line) => (
            <li key={line.id} className="text-sm leading-relaxed" data-partial={line.partial ? "true" : undefined}>
              <span className="mr-2 text-[11px] text-fg-muted">{line.role === "user" ? "你" : "助手"}</span>
              <span className="text-fg">{line.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
